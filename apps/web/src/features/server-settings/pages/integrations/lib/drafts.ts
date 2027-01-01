import type { Integration, IntegrationChanges, WebhookChanges } from '@discord/core';
import type { APIWebhook } from 'discord-api-types/v10';
import { createDraft } from '@/features/server-settings/lib/draft';
import type { Overrides } from './overrides';

export type WebhookValues = Required<WebhookChanges>;
export type IntegrationValues = Required<IntegrationChanges>;

export const webhookDraft = createDraft<WebhookValues>();
export const integrationDraft = createDraft<IntegrationValues>();

/** Who can use all commands of the app that's open. Single commands are changed in a modal. */
export const permissionsDraft = createDraft<{ overrides: Overrides }>();

export const toWebhookValues = ({ name, avatar, channel_id: channelId }: APIWebhook): WebhookValues => ({
  name: name ?? '',
  avatar,
  channel_id: channelId ?? '',
});

export const toIntegrationValues = (integration: Integration): IntegrationValues => ({
  expire_behavior: integration.expire_behavior ?? 0,
  expire_grace_period: integration.expire_grace_period ?? 1,
  enable_emoticons: integration.enable_emoticons ?? false,
});
