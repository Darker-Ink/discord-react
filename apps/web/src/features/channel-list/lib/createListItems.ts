import {
  getOverride,
  isChannelMuted,
  isFavorited,
  isMuted,
  isOptedIn,
  isThread,
  isVocal,
  sortChannels,
  type Channel,
  type ChannelGroup,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { isResource } from '@/features/server-guide/lib/guideAccess';
import type { ChannelItem, ListItem, ListItemsOptions, RowUnread, ShortcutItem, ThreadItem } from './listItems';
import type { Shortcut } from './shortcuts';
import { isInAudience } from './voiceUsers';

const NO_UNREAD: RowUnread = {
  isUnread: false,
  hasQuietUnread: false,
  mentionCount: 0,
  isLowImportance: false,
  isMuted: false,
};

const createShortcutItems = (shortcuts: Shortcut[], hasTasks: boolean, hasBoosts: boolean): ListItem[] => {
  const hasBoostGoal = hasBoosts && !hasTasks;
  const hasShortcuts = shortcuts.length > 0;

  if (!hasShortcuts && !hasBoostGoal && !hasTasks) {
    return [];
  }

  return [
    { type: 'gap', id: 'shortcuts-gap' },
    ...(hasTasks ? [{ type: 'taskProgress' as const, id: 'task-progress' }] : []),
    ...(hasBoostGoal ? [{ type: 'boostGoal' as const, id: 'boost-goal', hasShortcuts }] : []),
    ...shortcuts.map((shortcut): ShortcutItem => ({ type: 'shortcut', ...shortcut })),
    ...(hasShortcuts ? [{ type: 'divider' as const, id: 'shortcuts-divider' }] : []),
  ];
};

/** The rows of the channel list from top to bottom, without the ones that are hidden. */
export const createListItems = (options: ListItemsOptions): ListItem[] => {
  const {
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
    isOptInActive,
    suggestedIds,
    isVoiceExpanded,
  } = options;

  const getUnread = (channel: Channel) => unreads.get(channel.id) ?? NO_UNREAD;
  const getThreads = (channel: Channel) => threads.get(channel.id) ?? [];
  const getStates = (channel: Channel) => voiceStates.get(channel.id) ?? [];
  const hasPeople = (channel: Channel) => getStates(channel).length > 0;
  const isPinned = ({ id }: Channel) => isFavorited(id, settings);
  const isHidden = (channel: Channel) => isOptInActive && hidesResources && isResource(channel);

  const isPicked = (channel: Channel) => {
    return isHidden(channel) ? channel.id === selectedId : !isOptInActive || isOptedIn(channel, settings);
  };

  /** These are never hidden. */
  const isImportant = ({ id }: Channel) => {
    return id === selectedId || id === connectedId || (unreads.get(id)?.mentionCount ?? 0) > 0;
  };

  const isMutedWithParent = ({ id, parent_id: parentId }: Channel) => {
    return isMuted(getOverride(settings, id)) || isMuted(getOverride(settings, parentId));
  };

  const isShown = (channel: Channel) => {
    // Threads that are unread stay when only their channel is muted.
    const isQuiet = isThread(channel) ? getUnread(channel).isMuted : isChannelMuted(channel, settings);

    return isImportant(channel) || !(hidesMuted && isQuiet);
  };

  const staysWhenCollapsed = (channel: Channel) => {
    const { isUnread, isMuted } = getUnread(channel);

    const isCategoryMuted = !isThread(channel) && isChannelMuted(channel, settings);

    return isImportant(channel) || (isUnread && !isMuted && !isCategoryMuted);
  };

  const createVoiceItems = (channel: Channel, isCompact: boolean): ListItem[] => {
    const states = getStates(channel);
    const speakers = states.filter((state) => !isInAudience(channel, state));

    return states.length === 0
      ? []
      : [
          {
            type: 'voiceUsers',
            id: `${channel.id}-voice`,
            channel,
            states: speakers,
            audienceCount: states.length - speakers.length,
            isCompact: isCompact || (hiddenNames[channel.id] ?? false),
          },
        ];
  };

  const createThreadItems = (shownThreads: Channel[]) => {
    return shownThreads.map((thread, index): ThreadItem => ({
      type: 'thread',
      id: thread.id,
      channel: thread,
      isFirst: index === 0,
      isLast: index === shownThreads.length - 1,
      ...getUnread(thread),
    }));
  };

  const createChannelItem = (channel: Channel, isInClosedCategory = false): ChannelItem => ({
    type: 'channel',
    id: channel.id,
    channel,
    hasThreads: parentIds.has(channel.id),
    states: getStates(channel),
    isInClosedCategory,
    subtitle: subtitles.get(channel.id),
    ...getUnread(channel),
  });

  const createChannelItems = (channel: Channel, isCollapsed: boolean): ListItem[] => {
    const allThreads = getThreads(channel);
    const isOpen = [channel, ...allThreads].some(({ id }) => id === selectedId);
    const isQuiet = !isOpen && (isCollapsed || getUnread(channel).isMuted);

    const shownThreads = allThreads.filter((thread) => {
      return isOpen || (isShown(thread) && (!isQuiet || staysWhenCollapsed(thread)));
    });

    const isKept = isShown(channel) && (!isCollapsed || staysWhenCollapsed(channel));

    return shownThreads.length === 0 && !isKept
      ? []
      : [
          createChannelItem(channel, isCollapsed),
          ...createThreadItems(shownThreads),
          ...createVoiceItems(channel, isCollapsed),
        ];
  };

  const createSummaryItems = (category: Channel, channels: Channel[]): ListItem[] => {
    const states = channels
      .filter((channel) => isShown(channel) && channel.id !== selectedId && channel.id !== connectedId)
      .flatMap(getStates);

    return states.length === 0 ? [] : [{ type: 'voiceSummary', id: `${category.id}-voice`, states }];
  };

  const createGroupItems = ({ category, channels: allChannels }: ChannelGroup): ListItem[] => {
    const channels = allChannels.filter((channel) => isPicked(channel) && !isPinned(channel));

    if (!category) {
      const items = channels.flatMap((channel) => createChannelItems(channel, false));

      return items.length === 0 ? [] : [{ type: 'gap', id: 'channels-gap' }, ...items];
    }

    const isCollapsed = getOverride(settings, category.id)?.collapsed ?? false;
    const items = channels.flatMap((channel) => createChannelItems(channel, isCollapsed));

    // Without channels there's nothing to open it for, unless they're only hidden because it's closed.
    if (allChannels.length > 0 && !channels.some(isShown)) {
      return items;
    }

    return [
      { type: 'category', id: category.id, channel: category, isCollapsed, isMuted: getUnread(category).isMuted },
      ...items,
      ...(isCollapsed ? createSummaryItems(category, channels) : []),
    ];
  };

  const allChannels = groups.flatMap(({ channels }) => channels);

  const createPinnedItems = (): ListItem[] => {
    const pinned = sortChannels(allChannels.filter(isPinned));

    return pinned.length === 0
      ? []
      : [
          { type: 'title', id: 'pinned', title: intl.string(t.PINNED_CHANNELS) },
          ...pinned.flatMap((channel) => [
            createChannelItem(channel),
            ...createThreadItems(getThreads(channel)),
            ...createVoiceItems(channel, false),
          ]),
          { type: 'divider', id: 'pinned-divider' },
        ];
  };

  const unpicked = allChannels.filter((channel) => {
    return !isPicked(channel) && !isPinned(channel) && !isHidden(channel);
  });

  const isWithVoice = (channel: Channel) => isVocal(channel) && (isVoiceExpanded || hasPeople(channel));

  const isSuggested = (channel: Channel) => {
    if (isImportant(channel)) {
      return true;
    }

    return isThread(channel)
      ? getUnread(channel).isUnread || suggestedIds.includes(channel.id)
      : suggestedIds.includes(channel.id) && !isMutedWithParent(channel);
  };

  /** What the user didn't pick but may want to see now. */
  const createSuggestedItems = (): ListItem[] => {
    const suggested = unpicked.filter((channel) => {
      return !isWithVoice(channel) && [channel, ...getThreads(channel)].some(isSuggested);
    });

    return suggested.length === 0
      ? []
      : [
          {
            type: 'title',
            id: 'suggested',
            title: intl.string(t.RECENTS_CATEGORY_HEADER),
            clearableIds: suggested.flatMap((channel) => [channel, ...getThreads(channel)]).map(({ id }) => id),
          },
          ...suggested.flatMap((channel) => [
            createChannelItem(channel),
            ...createThreadItems(getThreads(channel)),
            ...createVoiceItems(channel, false),
          ]),
          { type: 'divider', id: 'suggested-divider' },
        ];
  };

  /** The voice channels that the user didn't pick, by category. */
  const createUnpickedVoiceItems = (): ListItem[] => {
    const voiceChannels = unpicked.filter(isVocal);

    if (voiceChannels.length === 0) {
      return [];
    }

    const createRows = (channels: Channel[]) => {
      return channels.flatMap((channel) => [
        { ...createChannelItem(channel), isUnpickedVoice: true },
        ...createVoiceItems(channel, !isVoiceExpanded),
      ]);
    };

    const active = voiceChannels.filter(hasPeople);

    const collapsedItems = (): ListItem[] =>
      active.length === 0
        ? []
        : [
            { type: 'divider', id: 'voice-divider' },
            { type: 'title', id: 'voice-active', title: intl.string(t.VOICE_CHANNELS_CATEGORY_HEADER) },
            ...createRows(active),
          ];

    const expandedItems = (): ListItem[] => [
      { type: 'divider', id: 'voice-divider' },
      ...groups.flatMap(({ category, channels }): ListItem[] => {
        const shown = channels.filter((channel) => voiceChannels.includes(channel));

        if (shown.length === 0) {
          return [];
        }

        return [
          category
            ? { type: 'title', id: `${category.id}-voice-title`, title: category.name ?? '' }
            : { type: 'gap', id: 'voice-gap' },
          ...createRows(shown),
        ];
      }),
    ];

    return [
      ...(isVoiceExpanded ? expandedItems() : collapsedItems()),
      { type: 'voiceToggle', id: 'voice-toggle', isExpanded: isVoiceExpanded },
    ];
  };

  return [
    ...createShortcutItems(shortcuts, hasTasks, hasBoostGoal),
    ...createPinnedItems(),
    ...createSuggestedItems(),
    ...groups.flatMap(createGroupItems),
    ...createUnpickedVoiceItems(),
  ];
};
