import { client } from './client';

const getChannel = (id: string | undefined) => client.stores.channels.getState().channels[id ?? ''];

/** Takes the place of the server id in the address of direct messages. */
export const DIRECT_MESSAGES = '@me';

/** Takes the place of the server id for channels that are opened from the Favorites page. */
export const FAVORITES = '@favorites';

export const LOGIN_PATH = '/login';
export const REGISTER_PATH = '/register';

// Opened from emails, with a token.
export const RESET_PASSWORD_PATH = '/reset';
export const VERIFY_EMAIL_PATH = '/verify';
export const AUTHORIZE_LOCATION_PATH = '/authorize-ip';
export const MESSAGE_REQUESTS_PATH = '/message-requests';

export const DISCOVERY_PATH = '/discovery';
export const DISCOVERY_SERVERS_PATH = '/discovery/servers';
export const DISCOVERY_APPS_PATH = '/discovery/applications';

/** All of the pages above. */
export const DISCOVERY_ROUTE = '/discovery/*?';

/** A server that the user applied to but isn't in. */
export const PENDING_SERVER_ROUTE = '/member-verification/:guildId';

export const getPendingServerPath = (guildId: string) => PENDING_SERVER_ROUTE.replace(':guildId', guildId);

export const CHANNEL_ROUTE = '/channels/:guildId/:channelId?/:messageId?';

/** A thread that's open next to its channel. */
export const THREAD_ROUTE = '/channels/:guildId/:channelId/threads/:threadId/:messageId?';

/** Both of the above. */
export const CHANNELS_ROUTE = '/channels/:guildId/*?';

/** `guildId` can be `DIRECT_MESSAGES` or `FAVORITES`. */
export const getChannelPath = (guildId: string | null | undefined, channelId?: string | null, messageId?: string) => {
  return ['/channels', guildId ?? DIRECT_MESSAGES, channelId, messageId].filter(Boolean).join('/');
};

/** The thread next to the channel that it's in. */
export const getThreadPath = (guildId: string, channelId: string, threadId: string, messageId?: string) => {
  return [getNearestPath(guildId, channelId), 'threads', threadId, messageId].filter(Boolean).join('/');
};

/** A link that works outside of this client too. */
export const getChannelLink = (guildId: string | null | undefined, channelId: string, messageId?: string) => {
  return `https://discord.com${getChannelPath(guildId, channelId, messageId)}`;
};

/** The channel in the address, for outside of React. `useCurrentRoute` follows the changes. */
export const getOpenChannelId = () => {
  const [, page, , channelId] = window.location.pathname.split('/');

  return page === 'channels' ? channelId : undefined;
};

/** Whether the Favorites page is open, for outside of React. */
export const isFavoritesOpen = () => window.location.pathname.startsWith(`/channels/${FAVORITES}`);

/** The server in the address, for outside of React. On the Favorites page it's the one of the open channel. */
export const getOpenGuildId = () => {
  const [, page, guildId] = window.location.pathname.split('/');

  if (page !== 'channels' || guildId === DIRECT_MESSAGES) {
    return;
  }

  return guildId === FAVORITES ? (getChannel(getOpenChannelId())?.guild_id ?? undefined) : guildId;
};

/** The way to a channel that stays on the Favorites page, if that's open and the channel is on it. */
export const getNearestPath = (guildId: string | null | undefined, channelId: string, messageId?: string) => {
  const favorites = client.stores.userSettings.getState().settings?.favorites?.favoriteChannels ?? {};
  const parentId = getChannel(channelId)?.parent_id;
  const isFavorite = channelId in favorites || (parentId && parentId in favorites);

  return getChannelPath(isFavoritesOpen() && isFavorite ? FAVORITES : guildId, channelId, messageId);
};
