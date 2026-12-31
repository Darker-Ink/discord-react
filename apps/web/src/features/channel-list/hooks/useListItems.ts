import { getChannelUnread, isThread, type Channel } from '@discord-react/core';
import { useMemo } from 'react';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuild, useGuildSettings } from '@/shared/hooks/useEntities';
import { createListItems } from '@/features/channel-list/lib/listItems';

/** Active threads that the user joined and the one that's open. */
const useThreads = (guildId: string, selectedId: string | null) => {
  return useClientStore('channels', ({ channels }) => {
    return Object.values(channels).filter((channel) => {
      const isFollowed = channel.member && !channel.thread_metadata?.archived;

      return channel.guild_id === guildId && isThread(channel) && (isFollowed || channel.id === selectedId);
    });
  });
};

const useUnreads = (guildId: string, channels: Channel[]) => {
  const guild = useGuild(guildId);
  const settings = useGuildSettings(guildId);

  const readStates = useClientStore('readStates', (state) => channels.map(({ id }) => state.readStates[id]));

  return useMemo(() => {
    if (!guild) {
      return new Map();
    }

    return new Map(
      channels.map((channel, index) => [channel.id, getChannelUnread(channel, readStates[index], settings, guild)]),
    );
  }, [guild, settings, channels, readStates]);
};

export const useListItems = (guildId: string, selectedId: string | null) => {
  const groups = useChannelGroups(guildId);
  const threads = useThreads(guildId, selectedId);
  const settings = useGuildSettings(guildId);

  const channels = useMemo(() => {
    return [
      ...groups.flatMap((group) => (group.category ? [group.category, ...group.channels] : group.channels)),
      ...threads,
    ];
  }, [groups, threads]);

  const unreads = useUnreads(guildId, channels);

  return useMemo(() => {
    const byParent = Map.groupBy(threads.toReversed(), ({ parent_id: parentId }) => parentId);

    return createListItems({ groups, threads: byParent, unreads, settings, selectedId });
  }, [groups, threads, unreads, settings, selectedId]);
};
