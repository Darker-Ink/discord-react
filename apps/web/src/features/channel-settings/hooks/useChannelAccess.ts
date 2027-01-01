import { canManageThread, isThread, Permissions, type Channel } from '@discord/core';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';

/** What the user can do with the channel in its settings. Threads belong to who made them, and to moderators. */
export const useChannelAccess = (channel: Channel) => {
  const { can } = usePermissions(channel.id);
  const userId = useCurrentUser()?.id ?? '';

  if (!isThread(channel)) {
    const canManage = can(Permissions.ManageChannels);

    return { can, canManage, canDelete: canManage };
  }

  return {
    can,
    canManage: canManageThread(channel, client.permissions.getChannel(channel.id), userId),
    canDelete: can(Permissions.ManageThreads),
  };
};

export type ChannelAccess = ReturnType<typeof useChannelAccess>;
