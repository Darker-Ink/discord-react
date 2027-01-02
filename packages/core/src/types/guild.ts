import type { APIEmoji, APIGuild, APIGuildMember, APIRole, APIStageInstance, APISticker } from 'discord-api-types/v10';
import type { ServerHubSettings } from './serverHub';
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

  /** What the server's owner says about it, in `GuildNSFWLevel`. `nsfw_level` is what counts. */
  owner_configured_content_level?: number | null;

  /** People need this role to write. */
  verification_role_id?: string | null;

  /** Missing or null where there is no hub. */
  guild_space_settings?: ServerHubSettings | null;

  /** Missing where it wasn't sent. The tag is null while the server has none. */
  profile?: { tag?: string | null; badge?: string | null } | null;

  /** The guild or clan in a game that the server belongs to. */
  linked_game_organization?: { application_id: string; game_organization_id: string } | null;
}

/** All that there is to know about a server from outside. */
export type BasicGuild = Pick<GuildProperties, 'id' | 'name' | 'icon'>;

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
  /** Only moderators get it. */
  unusual_dm_activity_until?: string | null;

  user_id: string;
  flags?: number;
  display_name_styles?: DisplayNameStyles | null;
}

export type Role = APIRole;

export type StageInstance = APIStageInstance & {
  /** Everyone who can join hears about it. */
  send_start_notification?: boolean;

  host_id?: string | null;
};
