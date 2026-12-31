import { navigate } from 'wouter/use-browser-location';
import { client } from './client';
import { getChannelPath } from './routes';
import { waitForState } from './waitForState';

/** Goes to a server that was just created or joined. */
export const openServer = async (guildId: string, channelId?: string) => {
  await waitForState(client.stores.guilds, ({ guilds }) => guildId in guilds);
  navigate(getChannelPath(guildId, channelId));
};

/** Goes to a channel that was just created. */
export const openNewChannel = async (guildId: string, channelId: string) => {
  await waitForState(client.stores.channels, ({ channels }) => channelId in channels);
  navigate(getChannelPath(guildId, channelId));
};
