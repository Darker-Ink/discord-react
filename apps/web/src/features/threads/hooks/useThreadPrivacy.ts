import { ChannelType, Permissions, type Channel } from '@discord-react/core';
import { usePermissions } from '@/shared/hooks/usePermissions';

const HAS_THREADS = new Set<ChannelType>([ChannelType.GuildText, ChannelType.GuildAnnouncement]);

/** Which kinds of threads the user can make in a channel. */
export const useThreadPrivacy = (channel: Channel) => {
  const { can } = usePermissions(channel.id);

  return {
    canBePublic: HAS_THREADS.has(channel.type) && can(Permissions.CreatePublicThreads | Permissions.ReadMessageHistory),
    canBePrivate: channel.type === ChannelType.GuildText && can(Permissions.CreatePrivateThreads),
  };
};

export const useCanCreateThreads = (channel: Channel) => {
  const { canBePublic, canBePrivate } = useThreadPrivacy(channel);

  return canBePublic || canBePrivate;
};
