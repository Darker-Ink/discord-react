import { intl, t } from '@discord/i18n';
import { useMemo, useState, type ReactNode } from 'react';
import { useAppCommands } from '@/features/app-launcher/hooks/useAppCommands';
import type { FoundCommand, LauncherApp } from '@/features/app-launcher/lib/types';
import { useCommandUseScore } from '@/features/commands';
import { Heading } from 'discord-mana';
import styles from './AppCommands.module.css';
import { CommandPlaceholders } from './CommandPlaceholders';
import { CommandRow } from './CommandRow';
import { CommandSortButton, type CommandOrder } from './CommandSortButton';

const MAX_RECENT = 5;

interface CommandListProps {
  title: string;
  children: ReactNode;

  /** Next to the title. */
  button?: ReactNode;
}

const CommandList = ({ title, button, children }: CommandListProps) => (
  <>
    <div className={styles.header}>
      <Heading variant="heading-xs/semibold">{title}</Heading>
      {button}
    </div>

    <div className={styles.list} role="list" aria-label={title}>
      {children}
    </div>
  </>
);

const renderRow = (found: FoundCommand) => <CommandRow key={found.command.id} {...found} />;

/** What an app can do in this channel, with what the user used lately at the top. */
export const AppCommands = ({ app }: { app: LauncherApp }) => {
  const { byName, byPopularity, isLoading } = useAppCommands(app);
  const getUseScore = useCommandUseScore();
  const [order, setOrder] = useState<CommandOrder>('popular');

  const recent = useMemo(() => {
    return byName
      .filter(({ command }) => getUseScore(command) > 0)
      .toSorted((a, b) => getUseScore(b.command) - getUseScore(a.command))
      .slice(0, MAX_RECENT);
  }, [byName, getUseScore]);

  if (!isLoading && byName.length === 0) {
    return null;
  }

  const shown = byPopularity && order === 'popular' ? byPopularity : byName;

  return (
    <div className={styles.commands}>
      {recent.length > 0 && (
        <CommandList title={intl.string(t.APP_LAUNCHER_HOME_RECENT_COMMANDS_HEADER)}>
          {recent.map(renderRow)}
        </CommandList>
      )}

      <CommandList
        title={intl.string(t.APP_LAUNCHER_USE_THIS_APP_HEADER)}
        button={byPopularity && <CommandSortButton order={order} onChange={setOrder} />}
      >
        {isLoading ? <CommandPlaceholders /> : shown.map(renderRow)}
      </CommandList>
    </div>
  );
};
