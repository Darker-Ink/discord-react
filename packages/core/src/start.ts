/**
 * What's needed before the app has loaded. It's `@discord/core/start`, apart from everything else, because every file that
 * this needs makes the start slower.
 */
export { getOpenToken, parseAccounts } from './accounts/savedAccounts';
export * from './clientProperties/desktopPlatforms';
export * from './clientProperties/launchProperties';
export type { ClientProperties, LaunchProperties } from './clientProperties/types';
export { DISCORD_ENDPOINTS, type Endpoints } from './endpoints';
export { getServerId, parseServer, type Server } from './servers/server';
export { limitConnections } from './limitConnections';
export { openEarlyConnection, type EarlyConnection } from './gateway/openEarlyConnection';
