import { GuildFeature, hasGuildFeature, isForum, isThread, Permissions, type Channel } from '@discord/core';
import { closeModal } from 'discord-mana';
import { channelModals } from '@/features/channels/modals';
import { openServerSettings } from '@/features/server-settings';
import { client } from '@/shared/lib/client';
import { getChannel, getGuild } from '@/shared/lib/guildData';
import { getPermissions } from '@/shared/lib/getPermissions';
import { findGuideUse } from './findGuideUse';
import type { DeletionBlocker } from './deleteConfirms';

const BLOCKED_KEY = 'cannot-delete-channel';

const findBlocker = async (channel: Channel): Promise<DeletionBlocker | null> => {
  const guild = getGuild(channel.guild_id);
  const needsUpdates = guild && hasGuildFeature(guild, GuildFeature.Community);

  return needsUpdates && guild.public_updates_channel_id === channel.id ? 'updates' : findGuideUse(channel);
};

const openBlocked = (guildId: string, blocker: DeletionBlocker) => {
  void channelModals.cannotDeleteChannel.open(
    {
      blocker,

      onOpenSettings: () => {
        closeModal(BLOCKED_KEY);
        openServerSettings(guildId, 'community');
      },
    },
    { modalKey: BLOCKED_KEY },
  );
};

/** For channels, categories and threads. The community may still need the channel, which has to change first. */
export const openDeleteChannel = async (channel: Channel) => {
  const parent = getChannel(channel.parent_id);

  if (isThread(channel) && parent && isForum(parent)) {
    const isModerator = getPermissions(channel.id).can(Permissions.ManageThreads);
    const hasReplies = (client.stores.messagePreviews.getState().counts[channel.id] ?? 0) > 0;

    void channelModals.deletePost.open({
      post: channel,
      canDeletePost: isModerator || !hasReplies,
      hasReplies: isModerator || hasReplies,
    });

    return;
  }

  const blocker = await findBlocker(channel);

  if (blocker) {
    openBlocked(channel.guild_id ?? '', blocker);

    return;
  }

  const { scheduledEvents } = client.stores.scheduledEvents.getState();
  const eventCount = Object.values(scheduledEvents).filter(({ channel_id: id }) => id === channel.id).length;

  void channelModals.deleteChannel.open({ channel, eventCount });
};
