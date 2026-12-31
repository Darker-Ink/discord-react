import type { GuildIconGuild, StatusType } from 'discord-mana';
import type { ChannelSummary } from '@/shared/lib/channels';
import type { Person } from '@/shared/lib/userNames';

interface Unread {
  isUnread?: boolean;
  mentions?: number;
}

export interface UserEntry {
  user: Person;
  status?: StatusType;
  mentions?: number;
  isFriend?: boolean;

  /** The servers you're both in. */
  guildIds?: string[];
}

export interface GroupEntry {
  group: { id: string; name: string; icon?: string | null };
  recipients: Person[];
  mentions?: number;
}

export interface ChannelEntry extends Unread {
  channel: ChannelSummary;
  categoryName?: string;
  guildName: string;
}

export interface GuildEntry extends Unread {
  guild: GuildIconGuild;
}

/** Everything the quick switcher can go to. */
export interface QuickSwitcherData {
  users: UserEntry[];
  groups: GroupEntry[];

  /** Text and voice channels that can be opened. */
  channels: ChannelEntry[];

  guilds: GuildEntry[];

  /** The one that's open. Searching people with @ stays in it. */
  currentGuild?: { id: string; name: string } | null;

  /** Channels and DMs (by the id of the person), the last one that was opened first. */
  recentIds?: string[];

  /** How often something is opened, by id. 1 changes nothing, 2 doubles its chances. */
  boosts?: Record<string, number>;
}

export type QuickSwitcherResult =
  | ({ type: 'user'; id: string } & UserEntry)
  | ({ type: 'group'; id: string } & GroupEntry)
  | ({ type: 'textChannel' | 'voiceChannel'; id: string } & ChannelEntry)
  | ({ type: 'guild'; id: string } & GuildEntry);

export interface QuickSwitcherHeader {
  type: 'header';
  id: string;
  text: string;
}

export type QuickSwitcherRow = QuickSwitcherResult | QuickSwitcherHeader;
