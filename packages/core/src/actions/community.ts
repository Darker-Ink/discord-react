import type { APIGuildWelcomeScreen } from 'discord-api-types/v10';
import { Routes } from '@core/constants';
import { toLoaded } from '@core/lib';
import type {
  GuildJoinRequest,
  JoinRequestStatus,
  NewMemberAction,
  NewMemberWelcome,
  Onboarding,
  ResourceChannel,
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

const replaceItem = <Item extends { channel_id: string }>(items: Item[], changed: Item) => {
  return items.map((item) => (item.channel_id === changed.channel_id ? { ...item, ...changed } : item));
};

/** What a server shows new members and asks of them, for the people who set it up. */
export const createCommunityActions = ({ rest, dispatcher, stores }: ActionContext) => {
  const changeGuide = (guildId: string, change: (guide: NewMemberWelcome) => Partial<NewMemberWelcome>) => {
    const guide = stores.onboarding.getState().welcomes[guildId]?.value;

    if (guide) {
      dispatcher.dispatch('NEW_MEMBER_WELCOME_CHANGE', { guildId, welcome: toLoaded({ ...guide, ...change(guide) }) });
    }
  };

  return {
    updateWelcomeScreen: async (guildId: string, changes: WelcomeScreenChanges) => {
      const screen = await rest.patch<APIGuildWelcomeScreen>(Routes.guilds.welcomeScreen(guildId), { body: changes });

      dispatcher.dispatch('WELCOME_SCREEN_CHANGE', { guildId, screen: toLoaded(screen) });
    },

    updateOnboarding: async (
      guildId: string,
      changes: Partial<Pick<Onboarding, 'enabled' | 'mode' | 'prompts' | 'default_channel_ids'>>,
    ) => {
      const saved = await rest.put<Onboarding>(Routes.guilds.onboarding(guildId), { body: changes });

      // The answer doesn't have what the user picked themselves.
      const known = stores.onboarding.getState().onboarding[guildId]?.value;

      dispatcher.dispatch('ONBOARDING_CHANGE', { guildId, onboarding: toLoaded({ ...known, ...changes, ...saved }) });
    },

    updateServerGuide: async (guildId: string, changes: Partial<NewMemberWelcome>) => {
      const welcome = await rest.put<NewMemberWelcome>(Routes.guilds.newMemberWelcome(guildId), { body: changes });

      const known = stores.onboarding.getState().welcomes[guildId]?.value;

      dispatcher.dispatch('NEW_MEMBER_WELCOME_CHANGE', {
        guildId,
        welcome: toLoaded({ ...known, ...changes, ...welcome } as NewMemberWelcome),
      });
    },

    /** `icon` is a data URI. */
    updateTaskIcon: async (guildId: string, channelId: string, icon: string) => {
      const task = await rest.patch<NewMemberAction>(Routes.guilds.newMemberAction(guildId, channelId), {
        body: { icon },
      });

      changeGuide(guildId, ({ new_member_actions: tasks }) => ({ new_member_actions: replaceItem(tasks, task) }));
    },

    updateResourceIcon: async (guildId: string, channelId: string, icon: string) => {
      const resource = await rest.put<ResourceChannel>(Routes.guilds.resourceChannel(guildId, channelId), {
        body: { icon },
      });

      changeGuide(guildId, ({ resource_channels: resources }) => ({
        resource_channels: replaceItem(resources, resource),
      }));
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
  };
};
