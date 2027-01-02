import { DISCORD_ENDPOINTS, type Endpoints } from '@core/endpoints';

/** Something else than Discord that works the same way. */
export interface Server {
  name: string;
  endpoints: Endpoints;
}

const DISCORD_HOST = /(^|\.)(discord(app)?\.(com|net|gg|media))$/;

const LOCAL_HOSTS = ['localhost', '127.0.0.1'];

const PROTOCOLS = { http: ['https:', 'http:'], ws: ['wss:', 'ws:'] };

/**
 * The address without a slash at the end, or null when it can't be used. Only the user's own computer can do without
 * encryption. Discord's addresses can't be part of another server, so that it can't pretend to be Discord.
 */
export const cleanEndpoint = (address: unknown, kind: keyof typeof PROTOCOLS): string | null => {
  const url = typeof address === 'string' ? URL.parse(address.trim()) : null;

  // Chrome takes spaces in a host.
  const isAddress = url && !/%/.test(url.hostname) && !url.username && !url.password && !url.search && !url.hash;

  if (!isAddress || DISCORD_HOST.test(url.hostname)) {
    return null;
  }

  const [secure, insecure] = PROTOCOLS[kind];
  const isAllowed = url.protocol === secure || (url.protocol === insecure && LOCAL_HOSTS.includes(url.hostname));

  // These would end a part of the page's security policy.
  return isAllowed ? url.href.replace(/\/+$/, '').replaceAll(';', '%3B').replaceAll(',', '%2C') : null;
};

/** Null when one that's needed is missing, or can't be used. */
export const cleanEndpoints = (endpoints: { [Name in keyof Endpoints]?: unknown }): Endpoints | null => {
  const api = cleanEndpoint(endpoints.api, 'http');
  const gateway = cleanEndpoint(endpoints.gateway, 'ws');
  const cdn = cleanEndpoint(endpoints.cdn, 'http');

  if (!api || !gateway || !cdn) {
    return null;
  }

  return {
    api,
    gateway,
    cdn,
    mediaProxy: cleanEndpoint(endpoints.mediaProxy, 'http') ?? cdn,

    // It's for logging in with a QR code, which only works with Discord's own mobile app.
    remoteAuth: '',
  };
};

/** The one that was saved. Null stands for Discord. */
export const parseServer = (saved: string | null): Server | null => {
  try {
    const { name, endpoints } = JSON.parse(saved ?? 'null') as Server;
    const cleaned = cleanEndpoints(endpoints);

    return cleaned && { name: String(name), endpoints: cleaned };
  } catch {
    return null;
  }
};

/**
 * Every place that gets the tokens of a server, so that its accounts are only used with exactly these. Nothing for
 * Discord.
 */
export const getServerId = ({ api, gateway }: Endpoints) => {
  return api === DISCORD_ENDPOINTS.api && gateway === DISCORD_ENDPOINTS.gateway ? undefined : `${api} ${gateway}`;
};
