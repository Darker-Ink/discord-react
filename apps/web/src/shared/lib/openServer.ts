import { navigate } from 'wouter/use-browser-location';
import { client } from './client';
import { getChannelPath } from './routes';

/** Resolves once the gateway sent the server. */
const waitForServer = (guildId: string) => {
  const { guilds } = client.stores;

  return new Promise<void>((resolve) => {
    if (guildId in guilds.getState().guilds) {
      resolve();

      return;
    }

    const unsubscribe = guilds.subscribe((state) => {
      if (guildId in state.guilds) {
        unsubscribe();
        resolve();
      }
    });
  });
};

/** Goes to a server that was just created or joined. */
export const openServer = async (guildId: string, channelId?: string) => {
  await waitForServer(guildId);
  navigate(getChannelPath(guildId, channelId));
};
