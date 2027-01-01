import { isForum, isUnreadOnEveryMessage, type Channel } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuild, useGuildSettings } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

/** How many posts of a forum are new, and how many have new messages. Both are 0 for other channels. */
export const usePostCounts = (channel: Channel) => {
  const guild = useGuild(channel.guild_id);
  const settings = useGuildSettings(channel.guild_id);

  const showsNew = useClientStore('guildSettings', ({ accountFlags }) => {
    return isForum(channel) && isUnreadOnEveryMessage(channel, settings, guild, accountFlags);
  });

  const newCount = useClientStore('readStates', () => (showsNew ? client.forums.countNewPosts(channel.id) : 0));

  const unreadCount = useClientStore('readStates', () => {
    return isForum(channel) ? client.forums.countUnreadPosts(channel.id) : 0;
  });

  return { newCount, unreadCount };
};
