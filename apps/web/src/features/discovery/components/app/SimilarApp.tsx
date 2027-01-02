import type { DirectoryApplication } from '@discord/core';
import { Clickable, Heading, Text } from 'discord-mana';
import { openApp } from '@/features/discovery/lib/appPlaces';
import { getAppIconURL } from '@/shared/lib/cdn';
import { ServerCount } from './ServerCount';
import styles from './SimilarApp.module.css';

const ICON_SIZE = 48;

export const SimilarApp = ({ app }: { app: DirectoryApplication }) => {
  const category = app.categories?.[0];

  return (
    <Clickable className={styles.app} onClick={() => openApp(app.id)}>
      <div className={styles.head}>
        <img
          className={styles.icon}
          src={getAppIconURL({ id: app.id, icon: app.icon ?? null }, ICON_SIZE)}
          alt=""
          width={ICON_SIZE}
          height={ICON_SIZE}
        />

        <div className={styles.names}>
          <Heading variant="heading-sm/semibold" color="text-strong" className={styles.name}>
            {app.name}
          </Heading>

          {category && (
            <Text variant="body-xs/medium" color="text-muted">
              {category.name}
            </Text>
          )}
        </div>
      </div>

      <Text variant="body-sm/medium" color="text-default" lineClamp={2}>
        {app.directory_entry?.short_description ?? app.description}
      </Text>

      <ServerCount app={app} isSmall />
    </Clickable>
  );
};
