import type {
  APIEmoji,
  APIGuild,
  APIGuildMember,
  APIGuildScheduledEvent,
  APIRole,
  APIStageInstance,
  APISticker,
  APIVoiceState,
} from 'discord-api-types/v10';
import type { DisplayNameStyles } from './user';

/** What the gateway calls `properties`. */
export type GuildProperties = Omit<APIGuild, 'roles' | 'emojis' | 'stickers'>;

export interface Guild extends GuildProperties {
  joined_at: string;
  member_count: number;
  roles: Record<string, APIRole>;
  emojis: APIEmoji[];
  stickers: APISticker[];
}

export interface Member extends Omit<APIGuildMember, 'user' | 'deaf' | 'mute' | 'flags'> {
  user_id: string;
  flags?: number;
  display_name_styles?: DisplayNameStyles | null;
}

export type Role = APIRole;

export type VoiceState = APIVoiceState;

export type ScheduledEvent = APIGuildScheduledEvent;

export type StageInstance = APIStageInstance;

/** An app that people use together in a voice channel. */
export interface ActivityInstance {
  application_id: string;
  instance_id: string;
  launch_id: string;
  location: { id: string; kind: string; channel_id?: string; guild_id?: string | null };
  participants?: { user_id: string; session_id: string; nonce?: string }[];
}

/** The user's own request to join a server that asks for one. */
export interface GuildJoinRequest {
  guild_id: string;
  user_id: string;
  application_status: string;
  created_at?: string | null;
  last_seen?: string | null;
  rejection_reason?: string | null;
  join_request_id?: string;
  id?: string;
}
