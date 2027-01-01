import { getSnowflakeTime, type Guild, type Integration } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import {
  Button,
  Card,
  ChevronSmallDownIcon,
  ChevronSmallRightIcon,
  Clickable,
  ClockIcon,
  IconButton,
  RefreshIcon,
} from 'discord-mana';
import { use, useState } from 'react';
import { IntegrationInfo } from '@/features/server-settings/pages/integrations/components/IntegrationInfo';
import { editCard } from '@/features/server-settings/pages/integrations/lib/integrationsView';
import { SERVICES, type ServiceType } from '@/features/server-settings/pages/integrations/lib/services';
import { UnsavedChangesContext } from '@/shared/components/UnsavedChanges';
import { client } from '@/shared/lib/client';
import { getUserTag } from '@/shared/lib/names';
import { useStreamerMode } from '@/shared/lib/streamerMode';
import { ServiceForm } from './ServiceForm';
import styles from './ServiceCard.module.css';

const getLinkText = (link: string) => {
  const { hostname, pathname } = new URL(link);

  return hostname + pathname;
};

const useDetails = ({ id, enabled, user, account }: Integration, type: ServiceType) => {
  const hidesNames = useStreamerMode('hidesPersonalInfo');
  const timestamp = getSnowflakeTime(id);

  if (enabled && user) {
    const text = hidesNames
      ? intl.formatToPlainString(t.INTEGRATION_ADDED_DATE, { timestamp })
      : intl.formatToPlainString(t.INTEGRATION_ADDED_USER_DATE, { timestamp, user: getUserTag(user) });

    return [{ icon: ClockIcon, text }];
  }

  const { name, getChannelURL } = SERVICES[type];
  const accountUrl = getChannelURL(account);

  return [
    {
      text: intl.format(t.INTEGRATIONS_ACCOUNT_DESCRIPTION, {
        serviceName: intl.string(name),
        accountUrl,
        accountUrlText: getLinkText(accountUrl),
      }),
    },
  ];
};

interface ServiceCardProps {
  guild: Guild;
  integration: Integration;
  type: ServiceType;
  isOpen: boolean;
}

/** A channel on Twitch or YouTube. It opens once it's turned on. */
export const ServiceCard = ({ guild, integration, type, isOpen }: ServiceCardProps) => {
  const { tryToLeave } = use(UnsavedChangesContext);
  const [isEnabling, setIsEnabling] = useState(false);
  const details = useDetails(integration, type);
  const Arrow = isOpen ? ChevronSmallDownIcon : ChevronSmallRightIcon;
  const info = <IntegrationInfo name={integration.name} details={details} />;

  const enable = async () => {
    setIsEnabling(true);

    await client.integrations.enable(guild.id, integration.type, integration.id).catch(() => {});
    await client.serverLists.loadIntegrations(guild.id, { force: true });

    setIsEnabling(false);
    editCard(integration.id);
  };

  if (!integration.enabled) {
    return (
      <Card className={styles.card}>
        <div className={styles.header}>
          {info}

          {isEnabling ? (
            <IconButton
              variant="primary"
              size="sm"
              disabled
              icon={RefreshIcon}
              aria-label={intl.string(t.INTEGRATIONS_ENABLE)}
            />
          ) : (
            <Button
              variant="primary"
              size="sm"
              text={intl.string(t.INTEGRATIONS_ENABLE)}
              onClick={() => tryToLeave(() => void enable())}
            />
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card className={styles.card}>
      <Clickable
        className={clsx(styles.header, styles.isLink)}
        aria-expanded={isOpen}
        onClick={() => tryToLeave(() => editCard(isOpen ? undefined : integration.id))}
      >
        {info}
        <Arrow size="custom" width={24} height={24} color="currentColor" className={styles.arrow} aria-hidden />
      </Clickable>

      {isOpen && <ServiceForm guild={guild} integration={integration} type={type} />}
    </Card>
  );
};
