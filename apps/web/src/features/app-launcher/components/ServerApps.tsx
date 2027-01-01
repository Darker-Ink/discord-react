import { intl, t } from '@discord/i18n';
import { useLauncher } from '@/features/app-launcher/lib/launcherContext';
import type { LauncherApp } from '@/features/app-launcher/lib/types';
import { AppRow } from './AppRow';
import { RowPlaceholders } from './RowPlaceholders';
import { LauncherSectionHeader } from './LauncherSectionHeader';
import styles from './ServerApps.module.css';

const MAX_APPS = 4;

interface ServerAppsProps {
  apps: LauncherApp[];
  isLoading: boolean;
}

export const ServerApps = ({ apps, isLoading }: ServerAppsProps) => {
  const { channel, show, showApp } = useLauncher();
  const title = intl.string(t.APP_LAUNCHER_HOME_APPS_IN_SERVER_HEADER);

  if (!channel.guild_id || (!isLoading && apps.length === 0)) {
    return null;
  }

  return (
    <div>
      <LauncherSectionHeader
        title={title}
        onToggle={apps.length > MAX_APPS ? () => show({ name: 'list', title, apps }) : undefined}
      />

      <div className={styles.apps}>
        {isLoading ? (
          <RowPlaceholders count={MAX_APPS} />
        ) : (
          apps.slice(0, MAX_APPS).map((app) => <AppRow key={app.id} app={app} onClick={() => showApp(app)} />)
        )}
      </div>
    </div>
  );
};
