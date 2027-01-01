import type { FunctionComponent } from 'react';
import type { GuildIconGuild, IconProps, StatusType } from 'discord-mana';
import type { ChannelSummary } from '@/shared/lib/channels';
import type { Person } from '@/shared/lib/names';

interface Unread {
  isUnread?: boolean;
  mentions?: number;

  /** None of the messages mention the user themselves. */
  isLowImportance?: boolean;
}

export interface UserEntry {
  user: Person;
  status?: StatusType;
  isMobile?: boolean;
  mentions?: number;
  isFriend?: boolean;

  /** The channel of the DM with them. */
  directMessageId?: string;

  /** Their nickname in each server that you're both in, or null where they have none. */
  guildNicks?: Record<string, string | null | undefined>;
}

export interface GroupEntry {
  group: { id: string; name: string; icon?: string | null };
  recipients: Person[];
  status?: StatusType;
  mentions?: number;
}

export interface ChannelEntry extends Unread {
  channel: ChannelSummary;
  categoryName?: string;
  guildName: string;

  /** Who's in the voice channel. */
  voiceUsers?: Person[];
}

export interface GuildEntry extends Unread {
  guild: GuildIconGuild;
}

/** A part of the app, like the settings. */
export interface PageEntry {
  page: { id: string; name: string; aliases?: string[] };
  Icon: FunctionComponent<IconProps<'color'>>;
}

/** A pasted link to somewhere in Discord. */
export interface LinkEntry {
  kind: 'invite' | 'message' | 'noAccess' | 'other';
  url: string;
}

/** What a prefix limits the search to. */
export type QuickSwitcherMode = 'allUsers' | 'users' | 'textChannels' | 'voiceChannels' | 'guilds';

/** Everything the quick switcher can go to. */
export interface QuickSwitcherData {
  users: UserEntry[];
  groups: GroupEntry[];

  /** Text and voice channels that can be opened, in the order of the channel list. */
  channels: ChannelEntry[];

  guilds: GuildEntry[];
  pages?: PageEntry[];

  /** The one that's open. Searching people with @ stays in it. */
  currentGuild?: { id: string; name: string } | null;

  /** What's open now isn't suggested. For a DM it's the id of the person, like in the lists below. */
  currentChannelId?: string;

  /** Channels and DMs (by the id of the person), the last one that was opened first. */
  recentIds?: string[];

  /** Channels and DMs with a message that wasn't sent yet, the newest one first. */
  draftIds?: string[];

  /** Channels and DMs with mentions, the newest one first. */
  mentionIds?: string[];

  /** Who wrote in the open channel, the last one first. */
  recentAuthorIds?: string[];

  /** How much servers, channels and DMs were used, by their id. What's used more comes first. */
  uses?: Record<string, number>;

  /** Tells what a link leads to, or nothing when it isn't one to Discord. */
  readLink?: (text: string) => LinkEntry | undefined;
}

export type QuickSwitcherResult =
  | ({ type: 'user'; id: string; matchedName?: string } & UserEntry)
  | ({ type: 'group'; id: string } & GroupEntry)
  | ({ type: 'textChannel' | 'voiceChannel'; id: string } & ChannelEntry)
  | ({ type: 'guild'; id: string } & GuildEntry)
  | ({ type: 'page'; id: string } & PageEntry)
  | ({ type: 'link'; id: string } & LinkEntry);

export interface QuickSwitcherHeader {
  type: 'header';
  id: string;
  text: string;
}

export type QuickSwitcherRow = QuickSwitcherResult | QuickSwitcherHeader;
