import type { Endpoints } from '@discord-react/core';

const { env } = import.meta;

const configured: Partial<Endpoints> = {
  api: env.VITE_API_ENDPOINT,
  gateway: env.VITE_GATEWAY_ENDPOINT,
  cdn: env.VITE_CDN_ENDPOINT,
  mediaProxy: env.VITE_MEDIA_PROXY_ENDPOINT,
  remoteAuth: env.VITE_REMOTE_AUTH_ENDPOINT,
};

const withoutEmpty = (endpoints: Partial<Endpoints>): Partial<Endpoints> => {
  const filled = Object.entries(endpoints).filter(([, address]) => Boolean(address));

  return Object.fromEntries(filled);
};

/** A test server's addresses from `.env.local`, used in place of Discord's. Builds always use Discord. */
export const testEndpoints = env.DEV ? withoutEmpty(configured) : {};
