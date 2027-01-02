import type { Channel, ChannelGroup, GuildSettings, VoiceState } from '@discord/core';
import type { Shortcut } from './shortcuts';
import type { VoiceSubtitle } from './voiceSubtitle';

export interface ShortcutItem extends Shortcut {
  type: 'shortcut';
}

/** Empty space, or space with a line in it. */
export interface GapItem {
  type: 'gap' | 'divider';
  id: string;
}

/** How much of what new members are asked to do is done. */
export interface TaskProgressItem {
  type: 'taskProgress';
  id: string;
}

/** How many boosts the server has. */
export interface BoostGoalItem {
  type: 'boostGoal';
  id: string;

  /** There are more rows under it. */
  hasShortcuts: boolean;
}

export interface RowUnread {
  isUnread: boolean;
  mentionCount: number;

  /** None of the counted messages mention the user. */
  isLowImportance: boolean;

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

  /** Some of its threads are open, also if the user isn't in them. */
  hasThreads: boolean;

  states: VoiceState[];

  /** It's with the voice channels that the user didn't pick, at the end of the list. */
  isUnpickedVoice?: boolean;

  /** It's still shown while its category is closed. */
  isInClosedCategory: boolean;

  /** The line under the name of a voice channel. */
  subtitle?: VoiceSubtitle;
}

export interface ThreadItem extends RowUnread {
  type: 'thread';
  id: string;
  channel: Channel;

  /** The line from the channel starts and ends at these. */
  isFirst: boolean;

  isLast: boolean;
}

/** The title of a part that isn't one of the server's categories. */
export interface TitleItem {
  type: 'title';
  id: string;
  title: string;

  /** The channels that the button next to it takes out of the list. */
  clearableIds?: string[];
}

/** The people in a voice channel, under it. */
export interface VoiceUsersItem {
  type: 'voiceUsers';
  id: string;
  channel: Channel;
  states: VoiceState[];

  /** Only their avatars, in one line. */
  isCompact: boolean;

  /** People who only listen in a stage. */
  audienceCount: number;
}

/** The people in the voice channels of a closed category. */
export interface VoiceSummaryItem {
  type: 'voiceSummary';
  id: string;
  states: VoiceState[];
}

/** Shows or hides the voice channels that the user didn't pick and that are empty. */
export interface VoiceToggleItem {
  type: 'voiceToggle';
  id: string;
  isExpanded: boolean;
}

export type ListItem =
  | TaskProgressItem
  | BoostGoalItem
  | ShortcutItem
  | GapItem
  | CategoryItem
  | TitleItem
  | ChannelItem
  | ThreadItem
  | VoiceUsersItem
  | VoiceSummaryItem
  | VoiceToggleItem;

export interface ListItemsOptions {
  /** New members have things to do. It takes the place of the boosts. */
  hasTasks: boolean;

  hasBoostGoal: boolean;

  /** With a server guide, the channels in it aren't in the list for who picks their own. */
  hidesResources: boolean;

  shortcuts: Shortcut[];
  groups: ChannelGroup[];

  /** Channel id to the threads under it. */
  threads: Map<string | null | undefined, Channel[]>;

  /** The channels with open threads. */
  parentIds: Set<string | null | undefined>;

  /** Channel id to who is in it, in order. */
  voiceStates: Map<string, VoiceState[]>;

  unreads: Map<string, RowUnread>;
  settings: GuildSettings | undefined;

  /** Muted channels aren't in the list. */
  hidesMuted: boolean;

  selectedId: string | null;

  /** The voice channel that the user is in on this device. */
  connectedId: string | null;

  subtitles: Map<string, VoiceSubtitle>;

  /** The voice channels where the user hid the names of who's in them. */
  hiddenNames: Record<string, boolean>;

  /** The user only sees the channels they picked, and what's suggested to them. */
  isOptInActive: boolean;

  /** What's suggested besides the channels that are open or have mentions: new ones, and where the user was lately. */
  suggestedIds: string[];

  /** Shows all voice channels that the user didn't pick, not only the ones with people in them. */
  isVoiceExpanded: boolean;
}
