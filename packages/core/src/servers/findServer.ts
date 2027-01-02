import { cleanEndpoint, cleanEndpoints, type Server } from './server';

const PATH = '/.well-known/discord-instance';

const MAX_NAME_LENGTH = 60;

/** It takes this long at most, in milliseconds. */
const TIMEOUT = 10_000;

/** What servers say about themselves. */
interface Instance {
  name?: unknown;
  endpoints?: Partial<Record<'api' | 'gateway' | 'cdn' | 'media_proxy', unknown>>;
}

export type ServerProblem =
  /** It isn't an address, or it's one of Discord's. */
  | 'address'
  /** Nothing answers there, or it doesn't let other websites ask. */
  | 'unreachable'
  /** Something answers, but not with what a server has to say. */
  | 'not-a-server';

export type FoundServer = { server: Server } | { problem: ServerProblem };

/** People leave the start out. */
const toOrigin = (address: string) => {
  const text = address.trim();
  const isLocal = /^(localhost|127\.0\.0\.1)(:|\/|$)/.test(text);
  const cleaned = cleanEndpoint(text.includes('://') ? text : `${isLocal ? 'http' : 'https'}://${text}`, 'http');

  return cleaned && new URL(cleaned).origin;
};

/** Asks an address where its API, gateway and files are. It sends nothing about the user. */
export const findServer = async (address: string): Promise<FoundServer> => {
  const origin = toOrigin(address);

  if (!origin) {
    return { problem: 'address' };
  }

  const response = await fetch(origin + PATH, {
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(TIMEOUT),
  }).catch(() => null);

  if (!response) {
    return { problem: 'unreachable' };
  }

  const instance = response.ok ? ((await response.json().catch(() => null)) as Instance | null) : null;
  const { api, gateway, cdn, media_proxy: mediaProxy } = instance?.endpoints ?? {};
  const endpoints = cleanEndpoints({ api, gateway, cdn, mediaProxy });

  if (!endpoints) {
    return { problem: 'not-a-server' };
  }

  const name = typeof instance?.name === 'string' ? instance.name.trim().slice(0, MAX_NAME_LENGTH) : '';

  return { server: { name: name || new URL(endpoints.api).host, endpoints } };
};
