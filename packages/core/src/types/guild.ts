import type {
  APIEmoji,
  APIGuild,
  APIGuildMember,
  APIGuildScheduledEvent,
  APIRole,
  APIStageInstance,
  APISticker,
} from 'discord-api-types/v10';
import type { DisplayNameStyles } from './user';

/** What servers bought with boosts one by one, in place of what comes with a level. */
export interface PremiumFeatures {
  features: string[];
  additional_emoji_slots: number;
  additional_sticker_slots: number;
  additional_sound_slots: number;
}

/** What the gateway calls `properties`. */
export interface GuildProperties extends Omit<APIGuild, 'roles' | 'emojis' | 'stickers'> {
  /** The picture over the server's home page. */
  home_header?: string | null;

  premium_features?: PremiumFeatures | null;

  /** People need this role to write. */
  verification_role_id?: string | null;
}

export interface Guild extends GuildProperties {
  /** Null while the user only looks around in it. */
  joined_at: string | null;

  /** The newest question of "Channels & Roles". */
  latest_onboarding_question_id?: string | null;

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
