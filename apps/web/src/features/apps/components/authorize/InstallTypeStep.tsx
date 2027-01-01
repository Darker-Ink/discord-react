import type { Application } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { ApplicationIntegrationType } from 'discord-api-types/v10';
import { ChevronSmallRightIcon, Clickable, Heading, Text } from 'discord-mana';
import type { getInstallTypes } from '@/features/apps/lib/installTypes';
import { isPartnerApp } from '@/shared/lib/applications';
import { getAppIconURL } from '@/shared/lib/cdn';
import { AppDescription } from './AppDescription';
import styles from './InstallTypeStep.module.css';

interface InstallTypeStepProps {
  application: Application;
  types: ReturnType<typeof getInstallTypes>;
  onPick: (type: ApplicationIntegrationType) => void;
}

const ICON_SIZE = 84;

/** For the user alone, or for a server. */
export const InstallTypeStep = ({ application, types, onPick }: InstallTypeStepProps) => (
  <div className={styles.step}>
    <header className={styles.header}>
      <img className={styles.icon} src={getAppIconURL(application, ICON_SIZE)} alt="" draggable={false} />

      <div className={styles.title}>
        <Heading variant="heading-xl/semibold" lineClamp={1}>
          {application.name}
        </Heading>

        {isPartnerApp(application) && (
          <div className={styles.partner}>
            <Text variant="body-xs/medium" color="text-default">
              {intl.string(t.APP_DIRECTORY_PARTNER)}
            </Text>
          </div>
        )}
      </div>

      {application.description && (
        <AppDescription className={styles.description} description={application.description} />
      )}
    </header>

    <ul className={styles.types}>
      {types.map(({ type, icon: Icon, title, subtitle }) => (
        <Clickable key={type} tag="li" className={styles.type} onClick={() => onPick(type)}>
          <Icon size="md" color="currentColor" className={styles.typeIcon} />

          <div className={styles.typeContent}>
            <div className={styles.texts}>
              <Text variant="body-md/medium" color="interactive-text-active">
                {intl.string(title)}
              </Text>

              <Text variant="body-xs/medium" color="text-muted">
                {intl.string(subtitle)}
              </Text>
            </div>

            <ChevronSmallRightIcon size="md" color="currentColor" className={styles.arrow} />
          </div>
        </Clickable>
      ))}
    </ul>
  </div>
);
