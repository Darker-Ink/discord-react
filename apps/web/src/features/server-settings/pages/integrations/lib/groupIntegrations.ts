import type { Integration } from '@discord/core';
import { WebhookType, type APIWebhook } from 'discord-api-types/v10';

export type IntegrationApp = NonNullable<Integration['application']>;

export interface AppIntegration {
  app: IntegrationApp;
  integration: Integration;
  webhooks: APIWebhook[];
}

export interface IntegrationGroups {
  apps: AppIntegration[];
  twitch: Integration[];
  youtube: Integration[];

  /** Made by people. */
  webhooks: APIWebhook[];

  /** Each one posts what's announced in a channel of another server. */
  followed: APIWebhook[];
}

/** Sorts them into the sections of the page. Webhooks that an app made are part of the app. */
export const groupIntegrations = (integrations: Integration[], webhooks: APIWebhook[]): IntegrationGroups => {
  const apps = new Map<string, AppIntegration>();
  const groups: IntegrationGroups = { apps: [], twitch: [], youtube: [], webhooks: [], followed: [] };

  for (const integration of integrations) {
    const { application: app, type } = integration;

    if (type === 'twitch' || type === 'youtube') {
      groups[type].push(integration);
    } else if (type === 'discord' && app) {
      apps.set(app.id, { app, integration, webhooks: [] });
    }
  }

  for (const webhook of webhooks) {
    const list =
      apps.get(webhook.application_id ?? '')?.webhooks ??
      (webhook.type === WebhookType.ChannelFollower ? groups.followed : groups.webhooks);

    list.push(webhook);
  }

  return { ...groups, apps: [...apps.values()] };
};

const hasScope = ({ scopes }: Integration, scope: string) => (scopes as string[] | undefined)?.includes(scope) ?? false;

export const hasBot = ({ app, integration }: AppIntegration) => Boolean(app.bot) && hasScope(integration, 'bot');

export const hasCommandsScope = ({ integration }: AppIntegration) => hasScope(integration, 'applications.commands');
