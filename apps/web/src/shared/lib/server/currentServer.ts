import { DISCORD_ENDPOINTS, getServerId, parseServer, type Endpoints } from '@discord/core/start';
import { testEndpoints } from '@/shared/lib/testEndpoints';

export const SERVER_KEY = 'discord-react:server';

/** Null for Discord. It's the same until the page loads again, so nothing meant for one server goes to another. */
export const currentServer = parseServer(localStorage.getItem(SERVER_KEY));

export const currentEndpoints: Endpoints = currentServer?.endpoints ?? { ...DISCORD_ENDPOINTS, ...testEndpoints };

/** Whose tokens can be used. Nothing for Discord's. */
export const currentServerId = getServerId(currentEndpoints);
