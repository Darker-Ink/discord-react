import { Clickable, Heading, Markdown, Text, type ScoredApplicationCommand } from 'discord-mana';
import { useAppMenu } from '@/features/app-launcher/hooks/useAppMenu';
import type { LauncherApp } from '@/features/app-launcher/lib/types';
import { AppIcon } from './AppIcon';
import styles from './AppRow.module.css';

interface AppRowProps {
  app: LauncherApp;

  /** Then the row is about this command of the app. */
  command?: ScoredApplicationCommand;

  onClick: () => void;
}

export const AppRow = ({ app, command, onClick }: AppRowProps) => {
  const { openContextMenu, contextMenu } = useAppMenu(app);

  return (
    <>
      <Clickable className={styles.row} onClick={onClick} onContextMenu={openContextMenu}>
        <div className={styles.content}>
          <AppIcon app={app} size={40} />

          <div className={styles.texts}>
            <Heading variant="heading-sm/semibold" color="text-strong" lineClamp={1}>
              {command?.displayName ?? app.name}
            </Heading>

            <Text variant="body-sm/normal" color="text-subtle" lineClamp={1}>
              <Markdown
                content={command?.displayDescription ?? app.description ?? ''}
                preset="embedTitleWithoutLinks"
              />
            </Text>
          </div>

          {command && (
            <Text className={styles.appName} variant="body-sm/normal" color="text-subtle">
              {app.name}
            </Text>
          )}

          <div className={styles.line} />
        </div>
      </Clickable>

      {contextMenu}
    </>
  );
};
