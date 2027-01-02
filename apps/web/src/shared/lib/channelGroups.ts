import { groupChannels, isCategory, Permissions, type ChannelGroup } from '@discord/core';
import { client } from './client';

/** An empty category is only useful to someone who can fill it. */
const isShown = ({ category, channels }: ChannelGroup) => {
  return (
    category === null || channels.length > 0 || client.permissions.canInChannel(category.id, Permissions.ManageChannels)
  );
};

/** The channels of a server that the user can see, in order. Threads aren't in it. */
export const getChannelGroups = (guildId: string): ChannelGroup[] => {
  const channels = Object.values(client.stores.channels.getState().byGuild[guildId] ?? {});
  const visible = channels.filter((channel) => isCategory(channel) || client.permissions.canView(channel));

  return groupChannels(visible).filter(isShown);
};
