import type { DirectoryApplication } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Heading, Text } from 'discord-mana';
import type { Ref } from 'react';
import { AppBanner } from '@/features/discovery/components/apps/AppBanner';
import { isPartnerApp } from '@/shared/lib/applications';
import { getAppIconURL } from '@/shared/lib/cdn';
import { AppButtons, type AppButtonsWidth } from './AppButtons';
import styles from './AppHead.module.css';

const ICON_SIZE = 96;

interface AppHeadProps {
  app: DirectoryApplication;
  buttonsRef: Ref<HTMLDivElement>;
  buttonsWidth: AppButtonsWidth;
}

export const AppHead = ({ app, buttonsRef, buttonsWidth }: AppHeadProps) => {
  const icon = getAppIconURL({ id: app.id, icon: app.icon ?? null }, ICON_SIZE);

  const notes = [
    isPartnerApp(app) && intl.string(t.APP_DIRECTORY_PARTNER),
    app.is_monetized && intl.string(t.APP_LAUNCHER_IAP_DISCLOSURE),
    app.embedded_activity_config?.displays_advertisements && intl.string(t.APP_LAUNCHER_ADS_DISCLOSURE),
  ].filter(Boolean);

  return (
    <>
      <AppBanner key={app.id} className={styles.banner} app={app} icon={icon} />

      <div className={styles.iconRow}>
        <img className={styles.icon} src={icon} alt="" />
      </div>

      <div className={styles.info}>
        <div className={styles.names}>
          <Heading variant="heading-xxl/semibold" color="text-strong" lineClamp={1}>
            {app.name}
          </Heading>

          <Text variant="body-xs/normal" color="text-muted">
            {notes.join(' • ')}
          </Text>
        </div>

        <div ref={buttonsRef}>
          <AppButtons app={app} size="md" width={buttonsWidth} />
        </div>
      </div>
    </>
  );
};
