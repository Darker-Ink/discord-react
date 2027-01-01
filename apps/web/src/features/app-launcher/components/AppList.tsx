import { intl, t } from '@discord/i18n';
import { Heading, ScrollerThin } from 'discord-mana';
import { useLauncher } from '@/features/app-launcher/lib/launcherContext';
import type { LauncherApp } from '@/features/app-launcher/lib/types';
import styles from './AppList.module.css';
import { AppRow } from './AppRow';
import { LauncherBackButton } from './LauncherBackButton';

interface AppListProps {
  title: string;
  apps: LauncherApp[];
}

/** Everything of a section that only shows its first apps. */
export const AppList = ({ title, apps }: AppListProps) => {
  const { showApp } = useLauncher();

  return (
    <section
      className={styles.list}
      aria-label={intl.formatToPlainString(t.APP_LAUNCHER_SECTION_VIEW_MORE_ARIA_LABEL, { sectionTitle: title })}
    >
      <div className={styles.header}>
        <LauncherBackButton className={styles.back} />

        <Heading variant="heading-sm/medium" color="text-strong">
          {title}
        </Heading>
      </div>

      <ScrollerThin>
        <div className={styles.apps}>
          {apps.map((app) => (
            <AppRow key={app.id} app={app} onClick={() => showApp(app)} />
          ))}
        </div>
      </ScrollerThin>
    </section>
  );
};
