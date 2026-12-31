import type { Channel } from '@discord-react/core';
import { channelModals } from '@/features/channels/modals';
import { client } from '@/shared/lib/client';
import { getGuild } from '@/shared/lib/guildData';
import { notBuiltYet } from '@/shared/lib/notBuiltYet';

/** For channels, categories and threads. */
export const openDeleteChannel = (channel: Channel) => {
  if (getGuild(channel.guild_id)?.public_updates_channel_id === channel.id) {
    void channelModals.cannotDeleteChannel.open({ blocker: 'updates', onOpenSettings: notBuiltYet });

    return;
  }

  const { scheduledEvents } = client.stores.scheduledEvents.getState();
  const eventCount = Object.values(scheduledEvents).filter(({ channel_id: id }) => id === channel.id).length;

  void channelModals.deleteChannel.open({ channel, eventCount });
};
