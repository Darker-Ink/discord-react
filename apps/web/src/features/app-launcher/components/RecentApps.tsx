import { intl, t } from '@discord/i18n';
import { Clickable, Tooltip } from 'discord-mana';
import { useAppMenu } from '@/features/app-launcher/hooks/useAppMenu';
import { useLauncher } from '@/features/app-launcher/lib/launcherContext';
import type { LauncherApp } from '@/features/app-launcher/lib/types';
import { AppIcon } from './AppIcon';
import styles from './RecentApps.module.css';
import { LauncherSectionHeader } from './LauncherSectionHeader';

const MAX_APPS = 8;

const RecentApp = ({ app }: { app: LauncherApp }) => {
  const { showApp } = useLauncher();
  const { openContextMenu, contextMenu } = useAppMenu(app);

  return (
    <>
      <Tooltip text={app.name}>
        <Clickable
          className={styles.app}
          aria-label={intl.formatToPlainString(t.APP_LAUNCHER_APP_CARD_ARIA_LABEL, {
            applicationName: app.name,
            applicationDescription: app.description ?? '',
          })}
          onClick={() => showApp(app)}
          onContextMenu={openContextMenu}
        >
          <AppIcon app={app} size={48} />
        </Clickable>
      </Tooltip>

      {contextMenu}
    </>
  );
};

/** The apps that the user uses the most, as icons. */
export const RecentApps = ({ apps }: { apps: LauncherApp[] }) => {
  const { show } = useLauncher();
  const title = intl.string(t.APP_LAUNCHER_HOME_RECENT_APPS_HEADER);

  return (
    <div>
      <LauncherSectionHeader
        title={title}
        onToggle={apps.length > MAX_APPS ? () => show({ name: 'list', title, apps }) : undefined}
      />

      <div className={styles.apps}>
        {apps.slice(0, MAX_APPS).map((app) => (
          <RecentApp key={app.id} app={app} />
        ))}
      </div>
    </div>
  );
};
