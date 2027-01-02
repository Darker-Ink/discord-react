import { isPrivateChannel, isThread } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useFavoriteChannels } from '@/shared/hooks/useFavoriteChannels';
import { client } from '@/shared/lib/client';

/** What's unread in the favorites and the threads under them. */
export const useFavoritesUnread = () => {
  const favorites = useFavoriteChannels();

  const channels = useClientStore('channels', ({ channels: all, byGuild }) => {
    const own = favorites.flatMap(({ id }) => all[id] ?? []);
    const ids = new Set(own.map(({ id }) => id));
    const guildIds = new Set(own.flatMap(({ guild_id: guildId }) => guildId ?? []));

    const threads = [...guildIds]
      .flatMap((guildId) => Object.values(byGuild[guildId] ?? {}))
      .filter(
        (channel) => isThread(channel) && channel.member && ids.has(channel.parent_id ?? '') && !ids.has(channel.id),
      );

    return [...own, ...threads];
  });

  const inServers = useClientStore('guildUnreads', ({ unreads }) => {
    const shown = channels.flatMap(({ id, guild_id: guildId }) => unreads[guildId ?? '']?.channels[id] ?? []);

    return {
      isUnread: shown.some(({ isUnreadInGuild }) => isUnreadInGuild),
      mentionCount: shown.reduce((sum, { mentionCount }) => sum + mentionCount, 0),
    };
  });

  const inMessages = useClientStore('readStates', ({ readStates }) => {
    const unread = channels.filter((channel) => {
      return isPrivateChannel(channel) && client.unreads.needsRead(channel, readStates.get(channel.id));
    });

    return {
      isUnread: unread.length > 0,
      mentionCount: unread.reduce((sum, { id }) => sum + (readStates.get(id)?.mentionCount ?? 0), 0),
    };
  });

  return {
    isUnread: inServers.isUnread || inMessages.isUnread,
    mentionCount: inServers.mentionCount + inMessages.mentionCount,
  };
};
