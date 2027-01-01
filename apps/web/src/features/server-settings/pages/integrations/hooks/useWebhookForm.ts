import type { APIWebhook } from 'discord-api-types/v10';
import { getFieldErrors } from '@/features/modals';
import { toWebhookValues, webhookDraft } from '@/features/server-settings/pages/integrations/lib/drafts';

/** What a webhook will be once it's saved, and what Discord said about it. */
export const useWebhookForm = (webhook: APIWebhook) => ({
  values: webhookDraft.useValues(toWebhookValues(webhook)),
  errors: getFieldErrors(webhookDraft.useState().error),
  change: webhookDraft.change,
});
