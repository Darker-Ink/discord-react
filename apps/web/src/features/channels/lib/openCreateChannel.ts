import type { Channel } from '@discord-react/core';
import type { ChannelToDuplicate, NewChannelOptions } from '@/features/channels/hooks/useNewChannel';
import { channelModals } from '@/features/channels/modals';
import { describeOwnMember, getChannel, getGuild } from '@/shared/lib/guildData';

interface NewChannel {
  /** Text without one. */
  type?: NewChannelOptions['initialType'];

  categoryId?: string | null;
  duplicateOf?: ChannelToDuplicate;
}

export const openCreateChannel = (guildId: string, { type, categoryId, duplicateOf }: NewChannel = {}) => {
  const guild = getGuild(guildId);

  if (guild) {
    void channelModals.newChannel.open({
      guild,
      member: describeOwnMember(guild),
      initialType: type,
      category: getChannel(categoryId),
      duplicateOf,
    });
  }
};

export const openDuplicateChannel = (channel: Channel) => {
  openCreateChannel(channel.guild_id ?? '', {
    categoryId: channel.parent_id,
    duplicateOf: channel as ChannelToDuplicate,
  });
};
