import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';
import { openPath, openPlace } from './openPlace';

/** Opens the channel whose call the user is in. */
export const showCall = () => {
  const { guildId, channelId } = client.stores.ownVoice.getState();

  if (channelId) {
    openPath(getChannelPath(guildId, channelId));
  }
};

/** Opens the server with the call that the user is in, in the channel that they had open there. */
export const returnToVoice = () => {
  const { guildId, channelId } = client.stores.ownVoice.getState();

  if (channelId) {
    openPlace(guildId);
  }
};
