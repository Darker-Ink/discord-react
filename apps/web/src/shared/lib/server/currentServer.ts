import { DISCORD_ENDPOINTS, getServerId, parseServer, type Endpoints, type Server } from '@discord/core/start';
import { testEndpoints } from '@/shared/lib/testEndpoints';

const KEY = 'discord-react:server';

/** What the dev server is set up with, if it's anything. */
const getTestServer = (): Server | null => {
  const endpoints = { ...DISCORD_ENDPOINTS, ...testEndpoints };

  return getServerId(endpoints) ? { name: new URL(endpoints.api).host, endpoints } : null;
};

/** Null for Discord. It's the same until the page loads again, so nothing meant for one server goes to another. */
export const currentServer = parseServer(localStorage.getItem(KEY)) ?? getTestServer();

export const currentEndpoints: Endpoints = currentServer?.endpoints ?? DISCORD_ENDPOINTS;

/** Whose tokens can be used. Nothing for Discord's. */
export const currentServerId = getServerId(currentEndpoints);

/** Loads the page again with another server, or with Discord for null. */
export const openServer = (server: Server | null) => {
  if (server) {
    localStorage.setItem(KEY, JSON.stringify(server));
  } else {
    localStorage.removeItem(KEY);
  }

  location.reload();
};
