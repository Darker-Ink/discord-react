import type { Guild, Integration } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Divider, Text } from 'discord-mana';
import { connectService } from '@/features/account';
import { IntegrationInfo } from '@/features/server-settings/pages/integrations/components/IntegrationInfo';
import { integrationDraft } from '@/features/server-settings/pages/integrations/lib/drafts';
import { useIntegrationsView } from '@/features/server-settings/pages/integrations/lib/integrationsView';
import { SERVICES, type ServiceType } from '@/features/server-settings/pages/integrations/lib/services';
import { helpArticle } from '@/shared/lib/helpArticle';
import { getErrorMessage } from '@discord/core';
import { ServiceCard } from './ServiceCard';
import styles from './ServiceSection.module.css';

const TEXTS = {
  twitch: { description: t.INTEGRATIONS_TWITCH_DESCRIPTION, help: t.INTEGRATIONS_TWITCH_HELP },
  youtube: { description: t.INTEGRATIONS_YOUTUBE_DESCRIPTION, help: t.INTEGRATIONS_YOUTUBE_HELP },
};

interface ServiceSectionProps {
  guild: Guild;
  type: ServiceType;
  integrations: Integration[];
}

/** The Twitch or YouTube channels whose subscribers get a role here. */
export const ServiceSection = ({ guild, type, integrations }: ServiceSectionProps) => {
  const service = SERVICES[type];
  const { description, help } = TEXTS[type];
  const { editedId } = useIntegrationsView();
  const error = getErrorMessage(integrationDraft.useState().error);

  return (
    <>
      <IntegrationInfo
        isHeader
        name={intl.string(service.name)}
        description={intl.string(description)}
        service={service}
      />

      <Divider className={styles.divider} />

      {error && (
        <Text variant="body-sm/normal" color="text-feedback-critical" className={styles.error}>
          {error}
        </Text>
      )}

      {integrations.map((integration) => (
        <ServiceCard
          key={integration.id}
          guild={guild}
          integration={integration}
          type={type}
          isOpen={integration.id === editedId}
        />
      ))}

      <Text variant="body-sm/normal" color="text-muted" className={styles.help}>
        {intl.format(help, {
          connectAction: () => void connectService(type),
          helpdeskArticle: helpArticle(service.article),
        })}
      </Text>
    </>
  );
};
