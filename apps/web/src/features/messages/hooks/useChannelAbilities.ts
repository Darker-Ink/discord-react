import { isPrivateChannel, isThread, Permissions, type Channel } from '@discord-react/core';
import { useMemo } from 'react';
import { useThreadPrivacy } from '@/features/threads/hooks/useThreadPrivacy';
import { useCanSend } from '@/shared/hooks/useCanSend';
import type { ChannelAbilities } from '@/features/messages/lib/getAbilities';
import { usePermissions } from '@/shared/hooks/usePermissions';

/** What the user can do with messages in the channel. Everyone can do most things in direct messages. */
export const useChannelAbilities = (channel: Channel): ChannelAbilities => {
  const { can } = usePermissions(channel.id);
  const isPrivate = isPrivateChannel(channel);
  const canSend = useCanSend(channel);
  const isLocked = isThread(channel) && channel.thread_metadata?.locked === true && !can(Permissions.ManageThreads);

  const canAddReactions = !isLocked && can(Permissions.AddReactions | Permissions.ReadMessageHistory);
  const canManageMessages = !isPrivate && !isLocked && can(Permissions.ManageMessages);
  const canPin = isPrivate || (!isLocked && can(Permissions.PinMessages));

  const { canBePublic: canStartThreads } = useThreadPrivacy(channel);

  return useMemo(
    () => ({ canSend, canAddReactions, canManageMessages, canPin, canStartThreads }),
    [canSend, canAddReactions, canManageMessages, canPin, canStartThreads],
  );
};
