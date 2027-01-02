import { ChannelType, Permissions, type Channel } from '@discord/core';
import { channelModals } from '@/features/channels/modals';
import { client } from '@/shared/lib/client';
import { getGuild } from '@/shared/lib/guildData';

/** Where the messages of an announcement channel can go: channels that the user may add webhooks to. */
const getDestinations = (followedId: string) => {
  const channels = Object.values(client.stores.channels.getState().channels).filter(({ id, type }) => {
    return (
      id !== followedId &&
      (type === ChannelType.GuildText || type === ChannelType.GuildAnnouncement) &&
      client.permissions.getChannel(id) & Permissions.ManageWebhooks
    );
  });

  return Object.values(client.stores.guilds.getState().guilds)
    .map((guild) => ({ guild, channels: channels.filter((channel) => channel.guild_id === guild.id) }))
    .filter((destination) => destination.channels.length > 0);
};

/** Lets the user have an announcement channel's messages in a server of theirs. */
export const openFollowChannel = (channel: Channel) => {
  const guild = getGuild(channel.guild_id);

  if (guild) {
    void channelModals.followChannel.open({ channel, guild, destinations: getDestinations(channel.id) });
  }
};
