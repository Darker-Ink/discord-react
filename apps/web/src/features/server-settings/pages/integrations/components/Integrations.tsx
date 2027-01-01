import type { Channel, Guild, Integration } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { APIWebhook } from 'discord-api-types/v10';
import { useManageableChannels } from '@/features/server-settings/pages/integrations/hooks/useManageableChannels';
import { groupIntegrations } from '@/features/server-settings/pages/integrations/lib/groupIntegrations';
import { useIntegrationsView } from '@/features/server-settings/pages/integrations/lib/integrationsView';
import { SERVICES } from '@/features/server-settings/pages/integrations/lib/services';
import { AppPage } from './app/AppPage';
import { Overview } from './Overview';
import { SectionPath } from './SectionPath';
import { ServiceSection } from './service/ServiceSection';
import { FollowingSection } from './webhooks/FollowingSection';
import { WebhooksSection } from './webhooks/WebhooksSection';

interface IntegrationsProps {
  guild: Guild;

  /** Only for what posts into this channel. `webhooks` has only its own then. */
  channel?: Channel;

  integrations: Integration[];
  webhooks: APIWebhook[];
  isLoading: boolean;
}

/** The overview of what's connected to a server or a channel, or one part of it. */
export const Integrations = ({ guild, channel, integrations, webhooks, isLoading }: IntegrationsProps) => {
  const { section, appId } = useIntegrationsView();
  const channelIds = new Set(useManageableChannels(guild.id).map(({ id }) => id));

  const groups = groupIntegrations(
    integrations,
    webhooks.filter((webhook) => channelIds.has(webhook.channel_id ?? '')),
  );

  const app = groups.apps.find((integration) => integration.app.id === appId);

  if (section === 'app' && app) {
    return (
      <>
        <SectionPath title={app.app.name} />
        <AppPage guild={guild} integration={app} />
      </>
    );
  }

  if ((section === 'twitch' || section === 'youtube') && groups[section].length > 0) {
    return (
      <>
        <SectionPath title={intl.string(SERVICES[section].name)} />
        <ServiceSection guild={guild} type={section} integrations={groups[section]} />
      </>
    );
  }

  if (section === 'webhooks') {
    return (
      <>
        <SectionPath title={intl.string(t.INTEGRATIONS_WEBHOOKS)} />
        <WebhooksSection guildId={guild.id} channel={channel} webhooks={groups.webhooks} />
      </>
    );
  }

  if (section === 'following') {
    return (
      <>
        <SectionPath title={intl.string(t.INTEGRATIONS_CHANNEL_FOLLOWING)} />
        <FollowingSection guildId={guild.id} followed={groups.followed} />
      </>
    );
  }

  return (
    <>
      <SectionPath />
      <Overview guild={guild} channel={channel} groups={groups} isLoading={isLoading} />
    </>
  );
};
