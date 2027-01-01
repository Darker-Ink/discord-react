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
export const createIntegrationActions = ({ rest, dispatcher }: ActionContext) => ({
  createWebhook: async (guildId: string, channelId: string, name: string) => {
    const webhook = await rest.post<APIWebhook>(Routes.channels.webhooks(channelId), { body: { name } });

    dispatcher.dispatch('WEBHOOK_SAVED', { guildId, webhook });

    return webhook;
  },

  updateWebhook: async (guildId: string, webhookId: string, changes: WebhookChanges) => {
    const webhook = await rest.patch<APIWebhook>(Routes.webhooks.root(webhookId), { body: changes });

    dispatcher.dispatch('WEBHOOK_SAVED', { guildId, webhook });

    return webhook;
  },

  deleteWebhook: async (guildId: string, webhookId: string) => {
    await rest.delete(Routes.webhooks.root(webhookId));
    dispatcher.dispatch('WEBHOOK_DELETED', { guildId, webhookId });
  },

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
