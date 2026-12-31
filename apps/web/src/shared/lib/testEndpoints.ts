import type { Endpoints } from '@discord-react/core';

const env = import.meta.env;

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

/** From `.env.local`. Builds always use Discord. */
export const testEndpoints = env.DEV ? withoutEmpty(configured) : {};
