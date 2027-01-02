import type { Channel } from '@discord/core';
import { getThreadPrivacy } from '@/features/threads/lib/threadPrivacy';
import { usePermissions } from '@/shared/hooks/usePermissions';

/** Which kinds of threads the user can make in a channel. */
export const useThreadPrivacy = (channel: Channel) => getThreadPrivacy(channel, usePermissions(channel.id).can);

export const useCanCreateThreads = (channel: Channel) => {
  const { canBePublic, canBePrivate } = useThreadPrivacy(channel);

  return canBePublic || canBePrivate;
};
