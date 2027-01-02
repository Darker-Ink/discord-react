import { ChannelType } from '@discord/core';
import { client } from '@/shared/lib/client';
import { setCallChatOpen, isCallChatOpen } from './callScreens';

/** Shows or hides the messages next to a voice channel. Returns false for other channels. */
export const toggleCallChat = (channelId: string) => {
  const isVoice = client.stores.channels.getState().channels[channelId]?.type === ChannelType.GuildVoice;

  if (isVoice) {
    setCallChatOpen(channelId, !isCallChatOpen(channelId));
  }

  return isVoice;
};
