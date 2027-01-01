import { ChannelType } from '@discord/core';
import { client } from '@/shared/lib/client';
import { setCallChatOpen, isCallChatOpen } from './callScreens';

/** Shows or hides the messages next to the voice channel that the user is in. */
export const toggleCallChat = () => {
  const channelId = client.stores.ownVoice.getState().channelId ?? '';

  if (client.stores.channels.getState().channels[channelId]?.type === ChannelType.GuildVoice) {
    setCallChatOpen(channelId, !isCallChatOpen(channelId));
  }
};
