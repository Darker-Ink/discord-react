import type { Integration } from '@discord/core';
import type { APIWebhook } from 'discord-api-types/v10';
import { useEffect } from 'react';
import { useOpenChannel } from '@/features/channel-settings/hooks/useOpenChannel';
import { Integrations } from '@/features/server-settings/pages/integrations/components/Integrations';
import { IntegrationsBar } from '@/features/server-settings/pages/integrations/components/IntegrationsBar';
import { useIntegrationChanges } from '@/features/server-settings/pages/integrations/hooks/useIntegrationChanges';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** Apps belong to the whole server. */
const NO_INTEGRATIONS: Integration[] = [];

const NO_WEBHOOKS: APIWebhook[] = [];

const useChannelLists = () => {
  const { channel, guild } = useOpenChannel();
  const webhooks = useClientStore('serverLists', ({ channelWebhooks }) => channelWebhooks[channel.id]);

  return {
    guildId: guild.id,
    integrations: NO_INTEGRATIONS,
    webhooks: webhooks?.value ?? NO_WEBHOOKS,
    isLoading: !webhooks?.value && !webhooks?.error,
  };
};

/** The webhooks of the channel, and the announcement channels it follows. */
export const ChannelIntegrationsPage = () => {
  const { channel, guild } = useOpenChannel();
  const { integrations, webhooks, isLoading } = useChannelLists();

  useEffect(() => void client.serverLists.loadChannelWebhooks(channel.id), [channel.id]);

  return (
    <Integrations
      guild={guild}
      channel={channel}
      integrations={integrations}
      webhooks={webhooks}
      isLoading={isLoading}
    />
  );
};

const Bar = () => {
  const { guildId, integrations, webhooks } = useChannelLists();

  return <IntegrationsBar guildId={guildId} integrations={integrations} webhooks={webhooks} />;
};

export const channelIntegrationsChanges = {
  useHasChanges: () => useIntegrationChanges(useChannelLists()).hasChanges,
  Bar,
};
