import type { FunctionComponent } from 'react';
import type { GuildIconGuild, IconProps, StatusType } from 'discord-mana';
import type { ChannelSummary } from '@/shared/lib/channels';
import type { Person } from '@/shared/lib/names';

interface Unread {
  isUnread?: boolean;
  mentions?: number;
}

export interface UserEntry {
  user: Person;
  status?: StatusType;
  isMobile?: boolean;
  mentions?: number;
  isFriend?: boolean;
  hasDirectMessage?: boolean;

  /** The servers you're both in. */
  guildIds?: string[];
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

  /** What's open now isn't suggested. */
  currentChannelId?: string;

  /** Channels and DMs (by the id of the person), the last one that was opened first. */
  recentIds?: string[];

  /** Channels and DMs with a message that wasn't sent yet, the newest one first. */
  draftIds?: string[];

  /** Who wrote in the open channel, the last one first. */
  recentAuthorIds?: string[];

  /** How often something is opened, by id. 1 changes nothing, 2 doubles its chances. */
  boosts?: Record<string, number>;

  /** Tells what a link leads to, or nothing when it isn't one to Discord. */
  readLink?: (text: string) => LinkEntry | undefined;
}

export type QuickSwitcherResult =
  | ({ type: 'user'; id: string } & UserEntry)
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
