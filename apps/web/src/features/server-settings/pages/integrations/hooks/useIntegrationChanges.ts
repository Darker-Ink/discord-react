import type { Integration } from '@discord/core';
import type { APIWebhook } from 'discord-api-types/v10';
import { useCommandPermissions, getShared } from '@/features/server-settings/pages/integrations/lib/commandPermissions';
import {
  integrationDraft,
  permissionsDraft,
  toIntegrationValues,
  toWebhookValues,
  webhookDraft,
} from '@/features/server-settings/pages/integrations/lib/drafts';
import { useIntegrationsView } from '@/features/server-settings/pages/integrations/lib/integrationsView';

interface IntegrationLists {
  guildId: string;
  integrations: Integration[];
  webhooks: APIWebhook[];
}

/** What's open to be changed: a webhook, the channel of a service or the permissions of an app. */
export const useIntegrationChanges = ({ guildId, integrations, webhooks }: IntegrationLists) => {
  const { editedId } = useIntegrationsView();
  const permissions = useCommandPermissions();
  const webhook = webhooks.find(({ id }) => id === editedId);
  const integration = integrations.find(({ id }) => id === editedId);
  const hasWebhookChanges = webhookDraft.useHasChanges(webhook && toWebhookValues(webhook));
  const hasIntegrationChanges = integrationDraft.useHasChanges(integration && toIntegrationValues(integration));
  const hasPermissionChanges = permissionsDraft.useHasChanges({ overrides: getShared(permissions, guildId) });

  return {
    webhook: hasWebhookChanges ? webhook : undefined,
    integration: hasIntegrationChanges ? integration : undefined,
    appId: hasPermissionChanges ? permissions.appId : undefined,
    hasChanges: hasWebhookChanges || hasIntegrationChanges || hasPermissionChanges,
  };
};
