import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { useHeightMotion } from '@/features/app-launcher/hooks/useHeightMotion';
import { useLauncher } from '@/features/app-launcher/lib/launcherContext';
import type { FoundCommand } from '@/features/app-launcher/lib/types';
import { AppRow } from './AppRow';
import styles from './FoundCommands.module.css';
import { LauncherSectionHeader } from './LauncherSectionHeader';

const MAX_COMMANDS = 4;

/** The best ones, until the user wants to see all. */
export const FoundCommands = ({ commands }: { commands: FoundCommand[] }) => {
  const { pick } = useLauncher();
  const [isExpanded, setIsExpanded] = useState(false);
  const { ref, isMoving } = useHeightMotion(isExpanded, MAX_COMMANDS);

  return (
    <div>
      <LauncherSectionHeader
        title={intl.string(t.COMMANDS)}
        isExpanded={isExpanded}
        onToggle={commands.length > MAX_COMMANDS ? () => setIsExpanded(!isExpanded) : undefined}
      />

      <div ref={ref} className={styles.results}>
        {(isExpanded || isMoving ? commands : commands.slice(0, MAX_COMMANDS)).map(({ command, app, section }) => (
          <AppRow key={command.id} app={app} command={command} onClick={() => pick(command, section)} />
        ))}
      </div>
    </div>
  );
};
