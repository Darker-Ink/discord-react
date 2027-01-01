import type { APIGuildWelcomeScreen } from 'discord-api-types/v10';
import { Routes } from '@core/constants';
import { toLoaded } from '@core/lib';
import type {
  GuildJoinRequest,
  JoinRequestStatus,
  NewMemberWelcome,
  Onboarding,
  VerificationField,
  VerificationForm,
} from '@core/types';
import type { RawChannel } from '@core/gateway/normalize';
import type { ActionContext } from './context';

export interface WelcomeScreenChanges extends Partial<APIGuildWelcomeScreen> {
  enabled?: boolean;
}

export interface VerificationFormChanges {
  enabled?: boolean;
  description?: string;
  form_fields?: VerificationField[];

  /** What happens to the requests that wait when it's turned off. */
  bulk_action?: 'APPROVED' | 'REJECTED';
}

export interface JoinRequestPage {
  status: JoinRequestStatus;
  limit?: number;
  before?: string;
  after?: string;
}

const REQUESTS_PER_PAGE = 25;

/** What a server shows new members and asks of them, for the people who set it up. */
export const createCommunityActions = ({ rest, dispatcher }: ActionContext) => ({
  updateWelcomeScreen: async (guildId: string, changes: WelcomeScreenChanges) => {
    const screen = await rest.patch<APIGuildWelcomeScreen>(Routes.guilds.welcomeScreen(guildId), { body: changes });

    dispatcher.dispatch('WELCOME_SCREEN_CHANGE', { guildId, screen: toLoaded(screen) });
  },

  updateOnboarding: async (
    guildId: string,
    changes: Partial<Pick<Onboarding, 'enabled' | 'mode' | 'prompts' | 'default_channel_ids'>>,
  ) => {
    const onboarding = await rest.put<Onboarding>(Routes.guilds.onboarding(guildId), { body: changes });

    dispatcher.dispatch('ONBOARDING_CHANGE', { guildId, onboarding: toLoaded(onboarding) });
  },

  updateServerGuide: async (guildId: string, changes: Partial<NewMemberWelcome>) => {
    const welcome = await rest.put<NewMemberWelcome>(Routes.guilds.newMemberWelcome(guildId), { body: changes });

    dispatcher.dispatch('NEW_MEMBER_WELCOME_CHANGE', { guildId, welcome: toLoaded(welcome) });
  },

  updateVerificationForm: async (guildId: string, changes: VerificationFormChanges) => {
    const form = await rest.patch<VerificationForm>(Routes.guilds.memberVerification(guildId), { body: changes });

    dispatcher.dispatch('MEMBER_VERIFICATION_CHANGE', { guildId, form: toLoaded(form) });
  },

  /** People who ask to join. `total` is how many there are with that status. */
  getJoinRequests: async (guildId: string, { limit = REQUESTS_PER_PAGE, ...page }: JoinRequestPage) => {
    const { guild_join_requests: requests = [], total } = await rest.get<{
      guild_join_requests?: GuildJoinRequest[];
      total: number;
    }>(Routes.members.joinRequests(guildId), { query: { limit, ...page } });

    return { requests, total };
  },

  /** All requests of one person, with the old ones. */
  getJoinRequestsOf: (guildId: string, userId: string) => {
    return rest.get<GuildJoinRequest[]>(Routes.members.userJoinRequests(guildId, userId));
  },

  answerJoinRequest: (
    guildId: string,
    requestId: string,
    action: Extract<JoinRequestStatus, 'APPROVED' | 'REJECTED'>,
    reason?: string,
  ) => {
    return rest.patch<GuildJoinRequest>(Routes.members.joinRequest(guildId, requestId), {
      body: { action, rejection_reason: reason },
    });
  },

  /** Opens a group DM with the person to talk about it. Resolves with the id of the channel. */
  interviewJoinRequest: async (requestId: string) => {
    const channel = await rest.post<RawChannel>(Routes.members.joinRequestChannel(requestId));

    dispatcher.dispatch('CHANNEL_CREATE', channel);

    return channel.id;
  },
});
