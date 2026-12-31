import type {
  APIEmoji,
  APIGuild,
  APIGuildMember,
  APIGuildScheduledEvent,
  APIRole,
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
