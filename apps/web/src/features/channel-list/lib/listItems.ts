import {
  getOverride,
  isChannelMuted,
  isOptedIn,
  type Channel,
  type ChannelGroup,
  type GuildSettings,
  type VoiceState,
} from '@discord-react/core';
import type { Shortcut } from './shortcuts';
import { isInAudience } from './voiceUsers';

export interface ShortcutItem extends Shortcut {
  type: 'shortcut';
}

/** Empty space, or space with a line in it. */
export interface GapItem {
  type: 'gap' | 'divider';
  id: string;
}

export interface RowUnread {
  isUnread: boolean;
  mentionCount: number;
  isMuted: boolean;

  /** There are new messages, but only mentions count as unread in this channel. */
  hasQuietUnread: boolean;
}

export interface CategoryItem {
  type: 'category';
  id: string;
  channel: Channel;
  isCollapsed: boolean;
  isMuted: boolean;
}

export interface ChannelItem extends RowUnread {
  type: 'channel';
  id: string;
  channel: Channel;
  hasThreads: boolean;
  states: VoiceState[];
}

export interface ThreadItem extends RowUnread {
  type: 'thread';
  id: string;
  channel: Channel;

  /** The line from the channel starts and ends at these. */
  isFirst: boolean;

  isLast: boolean;
}

/** The people in a voice channel, under it. */
export interface VoiceUsersItem {
  type: 'voiceUsers';
  id: string;
  states: VoiceState[];

  /** People who only listen in a stage. */
  audienceCount: number;
}

/** The people in the voice channels of a closed category. */
export interface VoiceSummaryItem {
  type: 'voiceSummary';
  id: string;
  states: VoiceState[];
}

export type ListItem =
  ShortcutItem | GapItem | CategoryItem | ChannelItem | ThreadItem | VoiceUsersItem | VoiceSummaryItem;

export interface ListItemsOptions {
  shortcuts: Shortcut[];
  groups: ChannelGroup[];

  /** Channel id to the threads under it. */
  threads: Map<string | null | undefined, Channel[]>;

  /** Channel id to who is in it, in order. */
  voiceStates: Map<string, VoiceState[]>;

  unreads: Map<string, RowUnread>;
  settings: GuildSettings | undefined;
  selectedId: string | null;
}

const NO_UNREAD: RowUnread = { isUnread: false, hasQuietUnread: false, mentionCount: 0, isMuted: false };

const createShortcutItems = (shortcuts: Shortcut[]): ListItem[] => {
  return shortcuts.length === 0
    ? []
    : [
        { type: 'gap', id: 'shortcuts-gap' },
        ...shortcuts.map((shortcut): ShortcutItem => ({ type: 'shortcut', ...shortcut })),
        { type: 'divider', id: 'shortcuts-divider' },
      ];
};

/** The rows of the channel list from top to bottom, without the ones that are hidden. */
export const createListItems = (options: ListItemsOptions): ListItem[] => {
  const { shortcuts, groups, threads, voiceStates, unreads, settings, selectedId } = options;

  const getUnread = (channel: Channel) => unreads.get(channel.id) ?? NO_UNREAD;

  /** These are never hidden. */
  const isImportant = (channel: Channel) => channel.id === selectedId || getUnread(channel).mentionCount > 0;

  const isShown = (channel: Channel) => {
    const isHiddenByMute = settings?.hide_muted_channels && isChannelMuted(channel, settings);

    return isImportant(channel) || (isOptedIn(channel, settings) && !isHiddenByMute);
  };

  const staysWhenCollapsed = (channel: Channel) => {
    const { isUnread, isMuted } = getUnread(channel);

    return isImportant(channel) || (isUnread && !isMuted);
  };

  const createVoiceItems = (channel: Channel): ListItem[] => {
    const states = voiceStates.get(channel.id) ?? [];
    const speakers = states.filter((state) => !isInAudience(channel, state));

    return states.length === 0
      ? []
      : [
          {
            type: 'voiceUsers',
            id: `${channel.id}-voice`,
            states: speakers,
            audienceCount: states.length - speakers.length,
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

  const createChannelItems = (channel: Channel, isCollapsed: boolean): ListItem[] => {
    const allThreads = threads.get(channel.id) ?? [];
    const isOpen = [channel, ...allThreads].some(({ id }) => id === selectedId);
    const isQuiet = !isOpen && (isCollapsed || getUnread(channel).isMuted);

    const shownThreads = allThreads.filter((thread) => isShown(thread) && (!isQuiet || staysWhenCollapsed(thread)));
    const isKept = isShown(channel) && (!isCollapsed || staysWhenCollapsed(channel));

    if (shownThreads.length === 0 && !isKept) {
      return [];
    }

    return [
      {
        type: 'channel',
        id: channel.id,
        channel,
        hasThreads: threads.has(channel.id),
        states: voiceStates.get(channel.id) ?? [],
        ...getUnread(channel),
      },
      ...createThreadItems(shownThreads),
      ...createVoiceItems(channel),
    ];
  };

  const createSummaryItems = (category: Channel, channels: Channel[]): ListItem[] => {
    const states = channels
      .filter((channel) => isShown(channel) && channel.id !== selectedId)
      .flatMap(({ id }) => voiceStates.get(id) ?? []);

    return states.length === 0 ? [] : [{ type: 'voiceSummary', id: `${category.id}-voice`, states }];
  };

  const channelItems = groups.flatMap(({ category, channels }): ListItem[] => {
    if (!category) {
      const items = channels.flatMap((channel) => createChannelItems(channel, false));

      return items.length === 0 ? [] : [{ type: 'gap', id: 'channels-gap' }, ...items];
    }

    const isCollapsed = getOverride(settings, category.id)?.collapsed ?? false;
    const items = channels.flatMap((channel) => createChannelItems(channel, isCollapsed));

    // Without channels there's nothing to open it for, unless they're only hidden because it's closed.
    if (channels.length > 0 && !channels.some(isShown)) {
      return items;
    }

    return [
      { type: 'category', id: category.id, channel: category, isCollapsed, isMuted: getUnread(category).isMuted },
      ...items,
      ...(isCollapsed ? createSummaryItems(category, channels) : []),
    ];
  });

  return [...createShortcutItems(shortcuts), ...channelItems];
};
