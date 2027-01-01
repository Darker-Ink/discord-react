import type { APIOverwrite, APIThreadMember, APIThreadMetadata, ChannelType } from 'discord-api-types/v10';
import type { Mutable } from './guildSettings';

/** How the user follows a thread. */
export type ThreadMember = APIThreadMember & Partial<Mutable>;

/** Slow mode counts these separately. */
export type SlowmodeKind = 'message' | 'thread';

/** Every kind of channel in one flat type. */
export interface Channel {
  id: string;
  type: ChannelType;

  /** Missing for DMs and group DMs. */
  guild_id?: string;

  name?: string | null;
  parent_id?: string | null;
  position?: number;
  permission_overwrites?: APIOverwrite[];
  topic?: string | null;

  /** Only when Discord wants another list than the one that follows from the overwrites. */
  member_list_id?: string;

  nsfw?: boolean;
  flags?: number;
  last_message_id?: string | null;
  last_pin_timestamp?: string | null;
  rate_limit_per_user?: number;
  user_limit?: number;
  bitrate?: number;

  /** The other people in a DM or group DM. */
  recipient_ids?: string[];

  /** Group DMs only. */
  icon?: string | null;

  owner_id?: string;
  nicks?: Record<string, string>;

  is_message_request?: boolean;
  is_spam?: boolean;

  /** Threads only. */
  thread_metadata?: APIThreadMetadata;

  /** How many people are in a thread. */
  member_count?: number;

  /** Missing when the user didn't join it. */
  member?: ThreadMember;

  message_count?: number;
}
