import type { APIGuildWelcomeScreen, APITemplate, APIWebhook } from 'discord-api-types/v10';
import type { Loadable } from '@core/lib';
import type { OnboardingStep, ServerLists } from '@core/stores';
import type {
  AcceptedInvite,
  GuildJoinRequest,
  GuildProfile,
  GuildSummary,
  Invite,
  JoinRequestStatus,
  ManagedInvite,
  NewMemberWelcome,
  Onboarding,
  VerificationForm,
} from '@core/types';

/** The people who asked to join a server the user moderates. */
interface ApplicantList {
  guildId: string;
  status: JoinRequestStatus;
}

/** About servers and getting into them. */
export interface GuildClientEvents {
  /** A server went down. What's known of it stays. */
  GUILD_UNAVAILABLE: { guildId: string };

  GUILD_PROFILE_CHANGE: { guildId: string; profile: Loadable<GuildProfile> };

  WELCOME_SCREEN_CHANGE: { guildId: string; screen: Loadable<APIGuildWelcomeScreen> };
  WELCOME_SCREEN_SEEN: { guildId: string };

  MEMBER_VERIFICATION_CHANGE: { guildId: string; form: Loadable<VerificationForm> };

  /** The user's own request. Null when they took it back or saw that it was accepted. */
  JOIN_REQUEST_CHANGE: { guildId: string; request: GuildJoinRequest | null };

  JOIN_REQUEST_GUILDS_LOADED: { guilds: GuildSummary[] };

  APPLICANTS_LOADING: ApplicantList;

  /** Without `requests` and `total` when it failed. */
  APPLICANTS_LOADED: ApplicantList & { requests?: GuildJoinRequest[]; total?: number };

  /** The list is loaded anew, from its other end. */
  APPLICANTS_RESET: ApplicantList;

  APPLICANT_LOADED: { request: GuildJoinRequest };
  APPLICANT_HISTORY_LOADED: { guildId: string; userId: string; requests: GuildJoinRequest[] };

  ONBOARDING_CHANGE: { guildId: string; onboarding: Loadable<Onboarding> };
  ONBOARDING_START: { guildId: string };
  ONBOARDING_STEP: { guildId: string; step: OnboardingStep };
  ONBOARDING_RESPOND: { guildId: string; optionIds: string[]; removedOptionIds: string[] };

  ONBOARDING_RESPONSES_SAVED: {
    guildId: string;
    responses: string[];
    promptsSeen: Record<string, number>;
    optionsSeen: Record<string, number>;
  };

  /** Roles that an answer gives or takes, before Discord says so. */
  MEMBER_ROLES_CHANGE: { guildId: string; userId: string; addedIds: string[]; removedIds: string[] };

  ONBOARDING_COMPLETE: { guildId: string };

  NEW_MEMBER_WELCOME_CHANGE: { guildId: string; welcome: Loadable<NewMemberWelcome> };
  NEW_MEMBER_ACTIONS_CHANGE: { guildId: string; channelIds: string[] };

  /** `key` is what comes after the last slash of the link. */
  INVITE_CHANGE: { key: string; invite: Loadable<Invite> };

  INVITE_ACCEPT_START: { key: string };
  INVITE_ACCEPTED: { key: string; invite: AcceptedInvite };
  INVITE_ACCEPT_FAILED: { key: string };

  /** By the user. */
  INVITE_CREATED: { channelId: string; invite: ManagedInvite };

  INVITE_REVOKED: { code: string; guildId?: string };

  /** By the user. */
  WEBHOOK_SAVED: { guildId: string; webhook: APIWebhook };

  WEBHOOK_DELETED: { guildId: string; webhookId: string };

  FRIEND_INVITES_CHANGE: { invites: Loadable<ManagedInvite[]> };

  GUILD_TEMPLATE_CHANGE: { code: string; template: Loadable<APITemplate> };
  GUILD_TEMPLATES_LOADED: { templates: APITemplate[] };
  GUILD_TEMPLATE_DELETED: { code: string };

  /** For a channel's own settings. */
  CHANNEL_WEBHOOKS_CHANGE: { channelId: string; webhooks: Loadable<APIWebhook[]> };

  SERVER_LIST_CHANGE: {
    [Kind in keyof ServerLists]: { kind: Kind; guildId: string; list: Loadable<ServerLists[Kind]> };
  }[keyof ServerLists];
}
