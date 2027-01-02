import { isLurking, isPrivateChannel, isThread, Permissions, type Channel } from '@discord/core';
import { useMemo } from 'react';
import { useTimeoutEnd } from '@/features/composer/hooks/useTimeoutEnd';
import { useThreadPrivacy } from '@/features/threads/hooks/useThreadPrivacy';
import { useCanFollow } from '@/shared/hooks/useCanFollow';
import { useCanSend } from '@/shared/hooks/useCanSend';
import type { ChannelAbilities } from '@/features/messages/lib/getAbilities';
import { useCurrentUser, useGuild, useMember } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';

/** What the user can do with messages in the channel. Everyone can do most things in direct messages. */
export const useChannelAbilities = (channel: Channel): ChannelAbilities => {
  const { can } = usePermissions(channel.id);
  const isPrivate = isPrivateChannel(channel);
  const canSend = useCanSend(channel);
  const canPublish = useCanFollow(channel) && canSend;
  const isLocked = isThread(channel) && channel.thread_metadata?.locked === true && !can(Permissions.ManageThreads);

  const isClosed = isLocked && channel.thread_metadata?.archived === true;

  const isTimedOut = useTimeoutEnd(channel) !== null;
  const isVisitor = isLurking(useGuild(channel.guild_id), useMember(channel.guild_id, useCurrentUser()?.id));

  const canJoinThreads = !isVisitor;

  const canAddReactions = !isClosed && can(Permissions.AddReactions | Permissions.ReadMessageHistory);
  const canUseReactions = !isClosed && !isTimedOut && !isVisitor;
  const canManageMessages = !isPrivate && !isLocked && can(Permissions.ManageMessages);
  const canPin = isPrivate || (!isLocked && can(Permissions.PinMessages));

  const canReadHistory = isPrivate || can(Permissions.ReadMessageHistory);

  const { canBePublic: canStartThreads } = useThreadPrivacy(channel);

  return useMemo(
    () => ({
      canSend,
      canAddReactions,
      canUseReactions,
      canManageMessages,
      canPublish,
      canPin,
      canStartThreads,
      canReadHistory,
      canJoinThreads,
      isVisitor,
    }),
    [
      canSend,
      canAddReactions,
      canUseReactions,
      canManageMessages,
      canPublish,
      canPin,
      canStartThreads,
      canReadHistory,
      canJoinThreads,
      isVisitor,
    ],
  );
};
