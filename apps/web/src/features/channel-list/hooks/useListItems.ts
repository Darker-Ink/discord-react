import { getOverride, isMuted, isOptInActive, isThread, type Channel } from '@discord/core';
import { useMemo } from 'react';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuild, useGuildSettings } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { useShortcuts } from '@/features/channel-list/hooks/useShortcuts';
import { useVoiceStates } from '@/features/channel-list/hooks/useVoiceStates';
import { createListItems } from '@/features/channel-list/lib/createListItems';
import { useIsVoiceExpanded } from '@/features/channel-list/lib/expandedVoice';
import type { RowUnread } from '@/features/channel-list/lib/listItems';

/** The open thread comes first when the user isn't in it, then the ones that were joined last. */
const getJoinTime = ({ member }: Channel) => (member ? Date.parse(member.join_timestamp) : Infinity);

const compareJoins = (a: Channel, b: Channel) => {
  const [first, second] = [getJoinTime(b), getJoinTime(a)];

  return first === second ? 0 : first - second;
};

/** Active threads that the user joined and the one that's open. */
const useThreads = (guildId: string, selectedId: string | null) => {
  return useClientStore('channels', ({ byGuild }) => {
    return Object.values(byGuild[guildId] ?? {}).filter((channel) => {
      const isFollowed = channel.member && !channel.thread_metadata?.archived;

      return isThread(channel) && (isFollowed || channel.id === selectedId);
    });
  });
};

const useUnreads = (guildId: string, channels: Channel[]) => {
  const settings = useGuildSettings(guildId);
  const unreads = useClientStore('guildUnreads', (state) => state.unreads[guildId]?.channels);

  return useMemo(() => {
    return new Map(
      channels.map((channel) => {
        const { isUnread = false, mentionCount = 0, hasNewMessages = false } = unreads?.[channel.id] ?? {};

        const row: RowUnread = {
          isUnread,
          mentionCount,

          // Channels of a muted category and threads of a muted channel don't look muted.
          isMuted: isMuted(isThread(channel) ? channel.member : getOverride(settings, channel.id)),
          hasQuietUnread: hasNewMessages && !isUnread && !client.unreads.isMutedAnywhere(channel),
        };

        return [channel.id, row];
      }),
    );
  }, [settings, channels, unreads]);
};

export const useListItems = (guildId: string, selectedId: string | null) => {
  const groups = useChannelGroups(guildId);
  const threads = useThreads(guildId, selectedId);
  const settings = useGuildSettings(guildId);
  const shortcuts = useShortcuts(guildId, groups);
  const voiceStates = useVoiceStates(guildId);

  const channels = useMemo(() => {
    return [
      ...groups.flatMap((group) => (group.category ? [group.category, ...group.channels] : group.channels)),
      ...threads,
    ];
  }, [groups, threads]);

  const unreads = useUnreads(guildId, channels);
  const isOptInOn = isOptInActive(useGuild(guildId), settings);
  const isVoiceExpanded = useIsVoiceExpanded(guildId);

  return useMemo(() => {
    const byParent = Map.groupBy(threads.toSorted(compareJoins), ({ parent_id: parentId }) => parentId);

    return createListItems({
      shortcuts,
      groups,
      threads: byParent,
      voiceStates,
      unreads,
      settings,
      selectedId,
      isOptInActive: isOptInOn,
      isVoiceExpanded,
    });
  }, [shortcuts, groups, threads, voiceStates, unreads, settings, selectedId, isOptInOn, isVoiceExpanded]);
};
