import { Permissions, type Integration } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { IntegrationExpireBehavior, type APIWebhook } from 'discord-api-types/v10';
import { Text } from 'discord-mana';
import { useIntegrationChanges } from '@/features/server-settings/pages/integrations/hooks/useIntegrationChanges';
import { saveSharedPermissions } from '@/features/server-settings/pages/integrations/lib/commandPermissions';
import {
  integrationDraft,
  permissionsDraft,
  toIntegrationValues,
  webhookDraft,
} from '@/features/server-settings/pages/integrations/lib/drafts';
import { resetCard } from '@/features/server-settings/pages/integrations/lib/integrationsView';
import { UnsavedChangesBar } from '@/shared/components/UnsavedChanges';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { client } from '@/shared/lib/client';

interface IntegrationsBarProps {
  guildId: string;
  integrations: Integration[];
  webhooks: APIWebhook[];
}

/** Saves whatever is open and was changed. */
export const IntegrationsBar = ({ guildId, integrations, webhooks }: IntegrationsBarProps) => {
  const { webhook, integration, appId } = useIntegrationChanges({ guildId, integrations, webhooks });
  const webhookState = webhookDraft.useState();
  const integrationState = integrationDraft.useState();
  const permissionsState = permissionsDraft.useState();
  const canKick = useGuildPermissions(guildId).can(Permissions.KickMembers);

  const needsKick = integrationState.changes.expire_behavior ?? integration?.expire_behavior;
  const isBlocked = !canKick && integration !== undefined && needsKick === IntegrationExpireBehavior.Kick;

  const save = () => {
    const { overrides } = permissionsState.changes;

    if (webhook) {
      void webhookDraft.save(() => client.integrations.updateWebhook(guildId, webhook.id, webhookState.changes));
    } else if (integration) {
      void integrationDraft.save(async () => {
        await client.integrations.update(guildId, integration.id, {
          ...toIntegrationValues(integration),
          ...integrationState.changes,
        });

        await client.serverLists.loadIntegrations(guildId, { force: true });
      });
    } else if (appId && overrides) {
      void permissionsDraft.save(() => saveSharedPermissions(guildId, appId, overrides));
    }
  };

  return (
    <UnsavedChangesBar
      isSaving={webhookState.isSaving || integrationState.isSaving || permissionsState.isSaving}
      isSaveDisabled={isBlocked}
      errorMessage={
        isBlocked ? (
          <Text variant="body-md/normal" color="text-feedback-critical">
            {intl.string(t.INTEGRATION_MISSING_KICK_PERMISSIONS_SHORT)}
          </Text>
        ) : undefined
      }
      onSave={save}
      onReset={resetCard}
    />
  );
};
