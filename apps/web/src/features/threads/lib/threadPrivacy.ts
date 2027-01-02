import { ChannelType, Permissions, type Channel } from '@discord/core';
import { client } from '@/shared/lib/client';

const HAS_THREADS = new Set<ChannelType>([ChannelType.GuildText, ChannelType.GuildAnnouncement]);

/** Which kinds of threads someone can make in a channel. */
export const getThreadPrivacy = ({ type }: Channel, can: (permission: bigint) => boolean) => ({
  canBePublic: HAS_THREADS.has(type) && can(Permissions.CreatePublicThreads | Permissions.ReadMessageHistory),
  canBePrivate: type === ChannelType.GuildText && can(Permissions.CreatePrivateThreads),
});

/** For outside of React. */
export const canCreateThreads = (channel: Channel) => {
  const { canBePublic, canBePrivate } = getThreadPrivacy(channel, (permission) =>
    client.permissions.canInChannel(channel.id, permission),
  );

  return canBePublic || canBePrivate;
};
