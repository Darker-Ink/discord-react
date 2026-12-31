import type { APIEmoji, APIRole, APISticker } from 'discord-api-types/v10';
import type {
  Channel,
  GatewayReadState,
  GuildProperties,
  GuildSettings,
  Member,
  Presence,
  Relationship,
  ScheduledEvent,
  User,
  VoiceState,
} from '@core/types';

/** What the gateway sends with the capabilities we ask for. Only the fields that are used. */

export interface Versioned<Entry> {
  entries: Entry[];
  partial: boolean;
}

export type RawPresence = Omit<Presence, 'user'> & { user?: Presence['user']; user_id?: string };

export type RawChannel = Channel & { recipients?: User[] };

export type RawMember = Omit<Member, 'user_id'> & { user?: User; user_id?: string };

export interface RawGuild {
  id: string;
  unavailable?: boolean;
  joined_at: string;
  member_count: number;
  properties: GuildProperties;
  roles: APIRole[];
  emojis: APIEmoji[];
  stickers: APISticker[];
  channels: RawChannel[];
  threads?: RawChannel[];
  members?: RawMember[];
  presences?: RawPresence[];
  voice_states?: VoiceState[];
  guild_scheduled_events?: ScheduledEvent[];
}

export interface RawReady {
  user: User;
  users?: User[];
  guilds: RawGuild[];
  merged_members?: RawMember[][];
  private_channels: RawChannel[];
  read_state?: Versioned<GatewayReadState>;
  user_guild_settings?: Versioned<GuildSettings>;
  user_settings_proto?: string;
  relationships: Relationship[];
  session_id: string;
  auth_token?: string;
}

export interface RawReadySupplemental {
  guilds: { id: string; voice_states?: VoiceState[] }[];
  merged_members?: RawMember[][];
  merged_presences?: { friends?: RawPresence[]; guilds?: RawPresence[][] };
  lazy_private_channels?: RawChannel[];
}
