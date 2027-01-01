import { ChannelType, isThread, type Channel } from '@discord/core';
import { client } from './client';
import { getChannel } from './guildData';

const CONVERSATIONS = new Set([ChannelType.DM, ChannelType.GroupDM]);

const addChannel = (channel: Channel) => {
  if (isThread(channel)) {
    client.dispatch('THREAD_UPDATE', channel);
  } else if (CONVERSATIONS.has(channel.type)) {
    client.dispatch('CHANNEL_CREATE', channel);
  }
};

/**
 * Threads that ended, or that the user isn't in, aren't loaded with the server, and neither are closed conversations.
 * Undefined when there's no such channel, or none for the user.
 */
export const loadChannel = async (channelId: string): Promise<Channel | undefined> => {
  if (!getChannel(channelId)) {
    await client.channels.fetch(channelId).then(addChannel, () => undefined);
  }

  return getChannel(channelId);
};
