import type {
  APIGuildForumTag,
  APIOverwrite,
  APIThreadMember,
  APIThreadMetadata,
  ChannelType,
} from 'discord-api-types/v10';
import type { Mutable } from './guildSettings';

export type ForumTag = APIGuildForumTag;

/** How the user follows a thread. */
export type ThreadMember = APIThreadMember & Partial<Mutable>;

/** Slow mode counts these separately. */
export type SlowmodeKind = 'message' | 'thread';

export interface SafetyWarning {
  id: string;
  type: number;
  expiry: string;
  dismiss_timestamp?: string | null;
}

/** The chat of a game that a channel is connected to. */
export interface LinkedLobby {
  application_id: string;
  lobby_id: string;

  /** The id of who linked it. */
  linked_by?: string;

  linked_at?: string;

  /** What the chat is called in the game. */
  lobby_name?: string | null;
}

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
  rate_limit_per_user?: number;
  user_limit?: number;
  bitrate?: number;

  /** The voice region. Null lets Discord pick one. */
  rtc_region?: string | null;

  /** One of `VideoQuality`. */
  video_quality_mode?: number;

  linked_lobby?: LinkedLobby | null;

  /** The other people in a DM or group DM. */
  recipient_ids?: string[];

  /** Group DMs only. */
  icon?: string | null;

  owner_id?: string;
  nicks?: Record<string, string>;

  is_message_request?: boolean;
  is_message_request_timestamp?: string | null;
  is_spam?: boolean;

  /** An app made the group. */
  managed?: boolean;

  /** About the other person in a DM. */
  safety_warnings?: SafetyWarning[];

  /** The user knows that someone they blocked is in the group. */
  blocked_user_warning_dismissed?: boolean;

  /** Threads only. */
  thread_metadata?: APIThreadMetadata;

  /** Missing when the user didn't join it. */
  member?: ThreadMember;

  /** About how many people are in a thread. Discord stops counting at 50. */
  member_count?: number;

  /** A few of the people in a thread. */
  member_ids_preview?: string[];

  /** Ids of the tags on a post. */
  applied_tags?: string[];

  /** Forums only. */
  available_tags?: ForumTag[];

  default_reaction_emoji?: { emoji_id: string | null; emoji_name: string | null } | null;

  /** One of `ForumSortOrder`. */
  default_sort_order?: number | null;

  /** One of `ForumLayout`. */
  default_forum_layout?: number;

  /** One of `ForumTagMatch`. */
  default_tag_setting?: string;

  /** In minutes. For new threads. */
  default_auto_archive_duration?: number;

  /** Threads only. When something other than a message happened in it. */
  last_non_message_activity_timestamp?: string | null;

  /** In seconds. For new threads. */
  default_thread_rate_limit_per_user?: number;
}
