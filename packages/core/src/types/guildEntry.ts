import type { APIPartialEmoji, GuildOnboardingMode, GuildOnboardingPromptType } from 'discord-api-types/v10';
import type { GuildVisibility } from '@core/constants';
import type { PartialUser } from './user';

/** What's known of a server that the user isn't in. */
export interface GuildSummary {
  id: string;
  name: string;
  icon: string | null;
  splash?: string | null;
  features?: string[];
}

export interface VerificationField {
  /** `TERMS`, `TEXT_INPUT`, `PARAGRAPH` or `MULTIPLE_CHOICE`. */
  field_type: string;

  label: string;
  required: boolean;
  description?: string | null;
  placeholder?: string | null;

  /** Of multiple choices. */
  choices?: string[];

  /** The rules to agree to. */
  values?: string[] | null;

  /** True for rules, the index of a choice, or a text. */
  response?: string | number | boolean | null;
}

/** What people agree to or answer before they can take part in a server. */
export interface VerificationForm {
  /** Sent back with the answers, so Discord knows which rules were agreed to. */
  version: string | null;

  description: string | null;
  form_fields: VerificationField[];
  guild?: GuildSummary | null;
  profile?: GuildProfile | null;
}

export type JoinRequestStatus = 'STARTED' | 'SUBMITTED' | 'REJECTED' | 'APPROVED';

/** A request to join a server that asks for one. */
export interface GuildJoinRequest {
  id?: string;
  join_request_id?: string;
  guild_id: string;
  user_id: string;
  user?: PartialUser | null;
  application_status: JoinRequestStatus;
  created_at?: string | null;

  /** A snowflake with the time of the answer. */
  actioned_at?: string | null;

  /** When the one who asked saw the answer. */
  last_seen?: string | null;

  form_responses?: VerificationField[] | null;
  rejection_reason?: string | null;
  actioned_by_user?: PartialUser | null;
  interview_channel_id?: string | null;
}

/** What a server is about, in a word or two. There are up to 5, in the order of `position`. */
export interface GuildTrait {
  label: string;
  position: number;
  emoji_id?: string | null;
  emoji_name?: string | null;
  emoji_animated?: boolean;
}

/** How much the members play a game. */
export interface GameActivity {
  activity_level: number;
  activity_score: number;
}

/** What's shown of a server to people who may not be in it. */
export interface GuildProfile {
  id: string;
  name: string;
  description: string;
  icon_hash: string | null;
  custom_banner_hash?: string | null;
  online_count: number;
  member_count: number;
  brand_color_primary?: string | null;
  visibility: GuildVisibility;
  traits: GuildTrait[];
  game_application_ids?: string[];

  /** By the ids in `game_application_ids`. */
  game_activity?: Record<string, GameActivity>;

  features?: string[];

  /** The server tag, like `MANA`. Null without one. */
  tag?: string | null;

  badge?: number | null;
  badge_hash?: string | null;
  badge_color_primary?: string | null;
  badge_color_secondary?: string | null;
  premium_subscription_count: number;
  premium_tier: number;
}

/** Images are data URIs, and null removes them. */
export interface GuildProfileChanges extends Partial<
  Pick<
    GuildProfile,
    | 'name'
    | 'description'
    | 'visibility'
    | 'brand_color_primary'
    | 'traits'
    | 'game_application_ids'
    | 'tag'
    | 'badge'
    | 'badge_color_primary'
    | 'badge_color_secondary'
  >
> {
  icon?: string | null;
  custom_banner?: string | null;
}

export interface OnboardingOption {
  id: string;
  title: string;
  description: string | null;
  emoji?: APIPartialEmoji | null;
  channel_ids: string[];
  role_ids: string[];
}

export interface OnboardingPrompt {
  id: string;
  title: string;
  type: GuildOnboardingPromptType;
  options: OnboardingOption[];
  single_select: boolean;
  required: boolean;

  /** Asked while joining. The others are only in "Channels & Roles". */
  in_onboarding: boolean;
}

/** The questions that set up which channels and roles someone gets. */
export interface Onboarding {
  guild_id: string;
  enabled: boolean;
  mode: GuildOnboardingMode;
  prompts: OnboardingPrompt[];
  default_channel_ids: string[];

  /** Too few channels or questions, so it can't be used. */
  below_requirements?: boolean;

  /** Ids of the options that the user picked. */
  responses?: string[];

  /** When the user saw each question and option, in milliseconds. */
  onboarding_prompts_seen?: Record<string, number>;

  onboarding_responses_seen?: Record<string, number>;
}

/** The "Server Guide". */
export interface NewMemberWelcome {
  guild_id: string;
  enabled: boolean;
  welcome_message: { author_ids: string[]; message: string } | null;
  new_member_actions: NewMemberAction[];
  resource_channels: ResourceChannel[];
}

/** Something for new members to do in a channel, like introducing themselves. */
export interface NewMemberAction {
  channel_id: string;

  /** 0 is to look at it and 1 to talk in it. */
  action_type: number;

  title: string;
  description?: string | null;
  emoji?: APIPartialEmoji | null;
  icon?: string | null;
}

/** A channel that's shown as a page in the server guide. */
export interface ResourceChannel {
  channel_id: string;
  title: string;
  description?: string | null;
  emoji?: APIPartialEmoji | null;
  icon?: string | null;
}
