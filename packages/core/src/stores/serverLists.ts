import type { APIGuildIntegration, APIGuildIntegrationApplication, APIWebhook } from 'discord-api-types/v10';
import { omit, updateLoaded, type Loadable } from '@core/lib';
import type { ManagedInvite } from '@core/types';
import { createEventStore } from './createEventStore';

/** What roles can require of someone's account in an app. */
export interface AppRoleRule {
  key: string;
  name: string;
  description: string;

  /** As `ApplicationRoleConnectionMetadataType`. */
  type: number;
}

export type Integration = Omit<APIGuildIntegration, 'application'> & {
  /** For apps that link accounts to roles. */
  role_connections_metadata?: AppRoleRule[] | null;

  application?: APIGuildIntegrationApplication & { role_connections_verification_url?: string | null };
};

/** The kinds of lists in the server settings that other people change at the same time. */
export interface ServerLists {
  integrations: Integration[];
  webhooks: APIWebhook[];
  invites: ManagedInvite[];
}

/** Each by server id, for servers whose settings were opened. */
export type ServerListsState = { [Kind in keyof ServerLists]: Record<string, Loadable<ServerLists[Kind]>> };

const EMPTY: ServerListsState = { integrations: {}, webhooks: {}, invites: {} };

/** Adds an integration to those of its server, or replaces it. */
const setIntegration = (
  { integrations }: ServerListsState,
  { guild_id: guildId, ...integration }: Integration & { guild_id: string },
) => ({
  integrations: updateLoaded(integrations, guildId, (list) => {
    return list.some(({ id }) => id === integration.id)
      ? list.map((other) => (other.id === integration.id ? { ...other, ...integration } : other))
      : [...list, integration];
  }),
});

export const createServerListsStore = createEventStore<ServerListsState>({
  initialState: EMPTY,
  handlers: {
    READY: () => EMPTY,

    SERVER_LIST_CHANGE: (state, { kind, guildId, list }) => ({ [kind]: { ...state[kind], [guildId]: list } }),

    INTEGRATION_CREATE: setIntegration,
    INTEGRATION_UPDATE: setIntegration,

    INTEGRATION_DELETE: ({ integrations }, { guild_id: guildId, id }) => ({
      integrations: updateLoaded(integrations, guildId, (list) => list.filter((integration) => integration.id !== id)),
    }),

    WEBHOOK_SAVED: ({ webhooks }, { guildId, webhook }) => ({
      webhooks: updateLoaded(webhooks, guildId, (list) => {
        return list.some(({ id }) => id === webhook.id)
          ? list.map((other) => (other.id === webhook.id ? { ...other, ...webhook } : other))
          : [...list, webhook];
      }),
    }),

    WEBHOOK_DELETED: ({ webhooks }, { guildId, webhookId }) => ({
      webhooks: updateLoaded(webhooks, guildId, (list) => list.filter(({ id }) => id !== webhookId)),
    }),

    INVITE_REVOKED: ({ invites }, { code, guildId }) => ({
      invites: guildId
        ? updateLoaded(invites, guildId, (list) => list.filter((invite) => invite.code !== code))
        : invites,
    }),

    GUILD_DELETE: (state, { id }) => ({
      integrations: omit(state.integrations, id),
      webhooks: omit(state.webhooks, id),
      invites: omit(state.invites, id),
    }),

    LOGOUT: () => EMPTY,
  },
});
