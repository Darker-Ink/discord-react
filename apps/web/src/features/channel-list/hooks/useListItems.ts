import { getOverride, isMuted, isOptInActive, isThread, type Channel } from '@discord/core';
import { lists } from '@discord/settings';
import { useMemo } from 'react';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';
import { useListedThreads } from '@/features/channel-list/hooks/useListedThreads';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuild, useGuildSettings } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { useShortcuts } from '@/features/channel-list/hooks/useShortcuts';
import { useSuggestedIds } from '@/features/channel-list/hooks/useSuggestedIds';
import { useVoiceStates } from '@/features/channel-list/hooks/useVoiceStates';
import { useVoiceSubtitles } from '@/features/channel-list/hooks/useVoiceSubtitles';
import { createListItems } from '@/features/channel-list/lib/createListItems';
import { useIsVoiceExpanded } from '@/features/channel-list/lib/expandedVoice';
import { useHiddenNames } from '@/features/channel-list/lib/hiddenNames';
import { useHasTasks } from '@/features/server-guide/hooks/useHasTasks';
import { hasServerGuide } from '@/features/server-guide/lib/guideAccess';
import type { RowUnread } from '@/features/channel-list/lib/listItems';

/** The open thread comes first when the user isn't in it, then the ones that were joined last. */
const getJoinTime = ({ member }: Channel) => (member ? Date.parse(member.join_timestamp) : Infinity);

const compareJoins = (a: Channel, b: Channel) => {
  const [first, second] = [getJoinTime(b), getJoinTime(a)];

  return first === second ? 0 : first - second;
};

const useUnreads = (guildId: string, channels: Channel[]) => {
  const settings = useGuildSettings(guildId);
  const unreads = useClientStore('guildUnreads', (state) => state.unreads[guildId]?.channels);

  return useMemo(() => {
    return new Map(
      channels.map((channel) => {
        const {
          isUnread = false,
          mentionCount = 0,
          isLowImportance = false,
          hasNewMessages = false,
        } = unreads?.[channel.id] ?? {};

        const row: RowUnread = {
          isUnread,
          mentionCount,
          isLowImportance,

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
  const { threads, parentIds } = useListedThreads(guildId, selectedId);
  const settings = useGuildSettings(guildId);
  const hidesMutedEverywhere = lists.use('hidesMutedChannels');
  const hidesMuted = hidesMutedEverywhere || (settings?.hide_muted_channels ?? false);
  const shortcuts = useShortcuts(guildId);
  const voiceStates = useVoiceStates(guildId);

  const channels = useMemo(() => {
    return [
      ...groups.flatMap((group) => (group.category ? [group.category, ...group.channels] : group.channels)),
      ...threads,
    ];
  }, [groups, threads]);

  const unreads = useUnreads(guildId, channels);
  const guild = useGuild(guildId);
  const hasBoostGoal = guild?.premium_progress_bar_enabled ?? false;
  const hasTasks = useHasTasks(guildId);
  const hidesResources = hasServerGuide(guild);
  const isOptInOn = isOptInActive(guild, settings);
  const suggestedIds = useSuggestedIds(guildId, channels, isOptInOn);
  const isVoiceExpanded = useIsVoiceExpanded(guildId);
  const connectedId = useClientStore('ownVoice', ({ channelId }) => channelId);
  const subtitles = useVoiceSubtitles(guildId, channels);
  const hiddenNames = useHiddenNames();

  return useMemo(() => {
    const byParent = Map.groupBy(threads.toSorted(compareJoins), ({ parent_id: parentId }) => parentId);

    return createListItems({
      hasTasks,
      hasBoostGoal,
      hidesResources,
      shortcuts,
      groups,
      threads: byParent,
      parentIds,
      voiceStates,
      unreads,
      settings,
      hidesMuted,
      selectedId,
      connectedId,
      subtitles,
      hiddenNames,
      isOptInActive: isOptInOn,
      suggestedIds,
      isVoiceExpanded,
    });
  }, [
    hasTasks,
    hasBoostGoal,
    hidesResources,
    shortcuts,
    groups,
    threads,
    parentIds,
    voiceStates,
    unreads,
    settings,
    hidesMuted,
    selectedId,
    connectedId,
    subtitles,
    hiddenNames,
    isOptInOn,
    suggestedIds,
    isVoiceExpanded,
  ]);
};
