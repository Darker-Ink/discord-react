import { Permissions } from '@discord/core';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { client } from '@/shared/lib/client';

/** All webhooks and integrations of a server that the user can manage. */
export const useIntegrationLists = (guildId: string) => {
  const { can } = useGuildPermissions(guildId);
  const canManage = can(Permissions.ManageGuild);
  const canManageWebhooks = can(Permissions.ManageWebhooks);
  const integrations = useClientStore('serverLists', (state) => state.integrations[guildId]);
  const webhooks = useClientStore('serverLists', (state) => state.webhooks[guildId]);

  return {
    integrations: (canManage && integrations?.value) || [],
    webhooks: (canManageWebhooks && webhooks?.value) || [],

    // Without webhooks the page shows as if there were none, but it waits for the integrations.
    isLoading: (canManage && !integrations?.value) || (canManageWebhooks && !webhooks?.value && !webhooks?.error),
  };
};

/** Gets both again, each time the page opens. */
export const useLoadIntegrations = (guildId: string) => {
  const { can } = useGuildPermissions(guildId);
  const canManage = can(Permissions.ManageGuild);
  const canManageWebhooks = can(Permissions.ManageWebhooks);

  useEffect(() => {
    if (canManage) {
      void client.serverLists.loadIntegrations(guildId);
    }
  }, [canManage, guildId]);

  useEffect(() => {
    if (canManageWebhooks) {
      void client.serverLists.loadWebhooks(guildId);
    }
  }, [canManageWebhooks, guildId]);
};
