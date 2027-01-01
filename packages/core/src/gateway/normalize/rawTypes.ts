import type { APIEmoji, APIRole, APISticker } from 'discord-api-types/v10';
import type {
  ActivityInstance,
  ActivityParticipant,
  Channel,
  ChannelOverride,
  ConnectedAccount,
  Consents,
  GameRelationship,
  GatewayReadState,
  GuildJoinRequest,
  GuildProperties,
  GuildSettings,
  Member,
  Message,
  Presence,
  Relationship,
  ScheduledEvent,
  Session,
  StageInstance,
  User,
  VoiceState,
} from '@core/types';

/** What the gateway sends with the capabilities we ask for. Only the fields that are used. */

export interface Versioned<Entry> {
  entries: Entry[];
  partial: boolean;
}

export type RawPresence = Omit<Presence, 'user'> & { user?: Presence['user']; user_id?: string };

/** A channel with the parts that change with its messages. They go to stores of their own. */
export interface ArrivedChannel extends Channel {
  last_message_id?: string | null;
  last_pin_timestamp?: string | null;

  /** Threads only, without the message it was made from. */
  message_count?: number;

  most_recent_message?: Message | null;
}

export type RawChannel = ArrivedChannel & { recipients?: User[] };

/** The API takes the overrides by channel id, but gives them as a list. */
export type RawGuildSettings = Omit<GuildSettings, 'channel_overrides'> & {
  channel_overrides?: ChannelOverride[] | Record<string, ChannelOverride>;
};

export type RawMember = Omit<Member, 'user_id'> & { user?: User; user_id?: string };

/** Without a channel, the user left. Servers leave out what's false in `PASSIVE_UPDATE_V2`. */
export type RawVoiceState = Partial<Omit<VoiceState, 'user_id' | 'channel_id'>> & {
  user_id: string;
  channel_id: string | null;
  member?: RawMember;
};

export interface RawActivityInstance extends ActivityInstance {
  participants: (ActivityParticipant & { member?: RawMember })[];
}

export interface RawGuild {
  id: string;
  unavailable?: boolean;

  /** It isn't allowed where the user is, and never becomes available. */
  geo_restricted?: boolean;

  /** These two are only here in restricted servers. */
  name?: string;

  icon?: string | null;

  /** With `partial`, only what changed since the version that the client has. We ask for no versions, so it's `full`. */
  data_mode?: 'full' | 'partial' | 'unavailable';

  partial_updates?: Partial<Pick<RawGuild, 'channels' | 'roles' | 'emojis' | 'stickers'>>;
  joined_at?: string | null;
  member_count: number;

  /** Only missing in partial servers. */
  properties?: GuildProperties;

  roles?: APIRole[];
  emojis?: APIEmoji[];
  stickers?: APISticker[];
  channels?: RawChannel[];
  threads?: RawChannel[];
  members?: RawMember[];
  presences?: RawPresence[];
  voice_states?: RawVoiceState[];
  guild_scheduled_events?: ScheduledEvent[];
  stage_instances?: StageInstance[];
  activity_instances?: ActivityInstance[];
  premium_subscription_count?: number;

  /** False when some of the threads were left out, because the client isn't subscribed to them. */
  has_threads_subscription?: boolean;
}

export interface RawReady {
  user: User;
  users?: User[];
  guilds: RawGuild[];
  merged_members?: RawMember[][];
  private_channels: RawChannel[];
  read_state?: Versioned<GatewayReadState>;
  user_guild_settings?: Versioned<RawGuildSettings>;
  user_settings_proto?: string;
  relationships: Relationship[];
  session_id: string;
  auth_token?: string;
  sessions?: Session[];
  connected_accounts?: ConnectedAccount[];
  friend_suggestion_count?: number;

  /** What the user has to do before they can go on, like verifying their email. */
  required_action?: string | null;

  country_code?: string;
  auth?: { authenticator_types?: number[] };
  auth_session_id_hash?: string;
  notification_settings?: { flags?: number };
  guild_join_requests?: GuildJoinRequest[];
  explicit_content_scan_version?: number;
  game_relationships?: (GameRelationship & { user?: User })[];

  /** Only some of them. */
  consents?: Consents;

  /** Whether the user can't change if their data is used for ads. */
  ad_personalization_toggles_disabled?: boolean | null;

  ad_personalization_first_party_locked?: boolean | null;
  ad_personalization_third_party_locked?: boolean | null;

  /** What laws change where the user is. Missing when it's nothing. */
  consents?: Consents;

  regional_feature_config?: { age_gated_features?: number; teen_by_default_settings?: number };
}

export interface RawReadySupplemental {
  guilds: {
    id: string;
    unavailable?: boolean;
    voice_states?: RawVoiceState[];
    activity_instances?: ActivityInstance[];
  }[];

  merged_members?: RawMember[][];
  merged_presences?: { friends?: RawPresence[]; guilds?: RawPresence[][] };
  lazy_private_channels?: RawChannel[];
}
