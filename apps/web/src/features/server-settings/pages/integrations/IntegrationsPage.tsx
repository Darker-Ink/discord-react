import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { Integrations } from './components/Integrations';
import { IntegrationsBar } from './components/IntegrationsBar';
import { useIntegrationChanges } from './hooks/useIntegrationChanges';
import { useIntegrationLists, useLoadIntegrations } from './hooks/useIntegrationLists';

export const IntegrationsPage = () => {
  const guild = useOpenGuild();

  useLoadIntegrations(guild.id);

  return <Integrations guild={guild} {...useIntegrationLists(guild.id)} />;
};

const useHasChanges = () => {
  const { id: guildId } = useOpenGuild();

  return useIntegrationChanges({ guildId, ...useIntegrationLists(guildId) }).hasChanges;
};

const Bar = () => {
  const { id: guildId } = useOpenGuild();
  const { integrations, webhooks } = useIntegrationLists(guildId);

  return <IntegrationsBar guildId={guildId} integrations={integrations} webhooks={webhooks} />;
};

export const integrationsChanges = { useHasChanges, Bar };
