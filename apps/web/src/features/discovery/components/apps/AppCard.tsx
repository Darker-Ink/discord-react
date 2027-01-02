import type { DirectoryApplication } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, Heading, Text } from 'discord-mana';
import { useState } from 'react';
import { openApp } from '@/features/discovery/lib/appPlaces';
import { isPromotedApp } from '@/shared/lib/applications';
import { getAppIconURL } from '@/shared/lib/cdn';
import { AppBanner } from './AppBanner';
import styles from './AppCard.module.css';

const ICON_SIZE = 48;

interface AppCardProps {
  app: DirectoryApplication;
  hasCategory?: boolean;
}

export const AppCard = ({ app, hasCategory = false }: AppCardProps) => {
  const [isHovered, setHovered] = useState(false);
  const icon = getAppIconURL({ id: app.id, icon: app.icon ?? null }, ICON_SIZE);
  const category = hasCategory ? app.categories?.[0] : undefined;
  const isPromoted = isPromotedApp(app);
  const hasNotes = Boolean(category) || isPromoted;

  return (
    <Clickable
      className={styles.card}
      aria-label={intl.string(t.GLOBAL_DISCOVERY_APPS_A11Y_VIEW_APPLICATION)}
      onClick={() => openApp(app.id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <AppBanner className={styles.banner} app={app} icon={icon} isAnimated={isHovered} />

      <div className={styles.iconRow}>
        <img className={styles.icon} src={icon} alt="" />
      </div>

      <div className={styles.details}>
        <Heading variant="heading-sm/semibold" color="text-strong" className={styles.name}>
          {app.name}
        </Heading>

        {hasNotes && (
          <div className={styles.notes}>
            {category && (
              <Text className={styles.category} variant="body-xs/medium" color="text-default">
                {category.name}
              </Text>
            )}

            {category && isPromoted && (
              <Text variant="body-xs/medium" color="text-subtle">
                •
              </Text>
            )}

            {isPromoted && (
              <Text variant="body-xs/medium" color="text-subtle">
                {intl.string(t.APP_LAUNCHER_PROMOTED)}
              </Text>
            )}
          </div>
        )}

        <Text className={styles.description} variant="body-sm/medium" color="text-default" lineClamp={hasNotes ? 2 : 3}>
          {app.directory_entry?.short_description ?? app.description}
        </Text>
      </div>
    </Clickable>
  );
};
