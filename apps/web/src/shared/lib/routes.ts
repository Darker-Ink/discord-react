/** Takes the place of the server id in the address of direct messages. */
export const DIRECT_MESSAGES = '@me';

export const LOGIN_PATH = '/login';
export const REGISTER_PATH = '/register';

// Opened from emails, with a token.
export const RESET_PASSWORD_PATH = '/reset';
export const VERIFY_EMAIL_PATH = '/verify';
export const AUTHORIZE_LOCATION_PATH = '/authorize-ip';
export const SETTINGS_PATH = '/settings';

export const CHANNEL_ROUTE = '/channels/:guildId/:channelId?/:messageId?';

/** `guildId` can be `DIRECT_MESSAGES`. */
export const getChannelPath = (guildId: string | null | undefined, channelId?: string | null, messageId?: string) => {
  return ['/channels', guildId ?? DIRECT_MESSAGES, channelId, messageId].filter(Boolean).join('/');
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
