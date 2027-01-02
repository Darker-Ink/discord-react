import type { Channel } from '@discord/core';
import { useMemo } from 'react';
import { useNewChannelIds } from '@/features/channel-browser/hooks/useNewChannelIds';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

const MAX_NEW = 2;

const byNewest = (a: string, b: string) => (BigInt(a) < BigInt(b) ? 1 : -1);

/** Channels for the top of a list that only has the ones that the user picked: the newest, and where they were lately. */
export const useSuggestedIds = (guildId: string, channels: Channel[], isOptInActive: boolean) => {
  const newIds = useNewChannelIds(guildId);

  // Visits are in the read states, and the settings know when the user cleared them.
  useClientStore('userSettings', ({ settings }) => settings?.guilds?.guilds[guildId]?.guildRecentsDismissedAt);

  const visitedIds = useClientStore('readStates', ({ readStates }) => {
    const visited = channels.filter((channel) =>
      client.unreads.wasVisitedRecently(channel, readStates.get(channel.id)),
    );

    return isOptInActive ? visited.map(({ id }) => id) : [];
  });

  return useMemo(
    () => (isOptInActive ? [...newIds.toSorted(byNewest).slice(0, MAX_NEW), ...visitedIds] : []),
    [isOptInActive, newIds, visitedIds],
  );
};
