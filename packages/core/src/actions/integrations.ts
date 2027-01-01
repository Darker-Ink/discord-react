import type { APIWebhook, IntegrationExpireBehavior } from 'discord-api-types/v10';
import { Routes } from '@core/constants';
import type { ActionContext } from './context';

export interface WebhookChanges {
  name?: string;

  /** A data URI. */
  avatar?: string | null;

  /** Moves it there. */
  channel_id?: string;
}

/** What happens to members whose subscription on Twitch or YouTube ends. */
export interface IntegrationChanges {
  expire_behavior?: IntegrationExpireBehavior;

  /** In days. */
  expire_grace_period?: number;

  enable_emoticons?: boolean;
}

/** Webhooks, and the apps and channels of other sites in a server. `serverLists` has all of them. */
export const createIntegrationActions = ({ rest }: ActionContext) => ({
  createWebhook: (channelId: string, name: string) => {
    return rest.post<APIWebhook>(Routes.channels.webhooks(channelId), { body: { name } });
  },

  updateWebhook: (webhookId: string, changes: WebhookChanges) => {
    return rest.patch<APIWebhook>(Routes.webhooks.root(webhookId), { body: changes });
  },

  deleteWebhook: (webhookId: string) => rest.delete(Routes.webhooks.root(webhookId)),

  /** Turns on one that the user's connections offer. */
  enable: (guildId: string, type: string, id: string) => {
    return rest.post(Routes.guilds.integrations(guildId), { body: { type, id } });
  },

  update: (guildId: string, integrationId: string, changes: IntegrationChanges) => {
    return rest.patch(Routes.guilds.integration(guildId, integrationId), { body: changes });
  },

  /** Gets its subscribers now. */
  sync: (guildId: string, integrationId: string) => rest.post(Routes.guilds.syncIntegration(guildId, integrationId)),

  /** Removes the app too, with its bot. */
  remove: (guildId: string, integrationId: string) => rest.delete(Routes.guilds.integration(guildId, integrationId)),
});
