import type { Guild, GuildCommand } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ApplicationCommandType, ApplicationIntegrationType, InteractionContextType } from 'discord-api-types/v10';
import {
  Card,
  CircleInformationIcon,
  Clickable,
  Divider,
  PaperIcon,
  SearchBar,
  SlashBoxIcon,
  Text,
} from 'discord-mana';
import { Fragment, use, useState } from 'react';
import { CopyIdMenu } from '@/features/server-settings/components/CopyIdMenu';
import { useCommandPermissions } from '@/features/server-settings/pages/integrations/lib/commandPermissions';
import { getCommandName, isSlashCommand } from '@/features/server-settings/pages/integrations/lib/commandText';
import type { IntegrationApp } from '@/features/server-settings/pages/integrations/lib/groupIntegrations';
import { serverSettingsModals } from '@/features/server-settings/modals';
import { UnsavedChangesContext } from '@/shared/components/UnsavedChanges';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { isFuzzyMatch } from '@/shared/lib/isFuzzyMatch';
import { SettingsCard } from './SettingsCard';
import styles from './CommandList.module.css';

/** Commands for users and messages come after the ones that are typed. */
const getOrder = ({ type }: GuildCommand) => (type === ApplicationCommandType.ChatInput ? 0 : 1);

const isForServers = ({ integration_types: types, contexts }: GuildCommand) => {
  return (
    (types?.includes(ApplicationIntegrationType.GuildInstall) ?? true) &&
    (contexts?.includes(InteractionContextType.Guild) ?? true)
  );
};

/** With a slash at the start, only the ones that are typed. */
const findCommands = (commands: GuildCommand[], query: string) => {
  const isForSlash = query.startsWith('/');
  const search = isForSlash ? query.slice(1) : query;

  return commands
    .filter((command) => isForServers(command) && (!isForSlash || isSlashCommand(command)))
    .filter(
      (command) => !search || command.id === search || isFuzzyMatch(search, command.name_localized ?? command.name),
    )
    .toSorted((a, b) => getOrder(a) - getOrder(b) || a.name.localeCompare(b.name));
};

interface CommandRowProps {
  guild: Guild;
  app: IntegrationApp;
  command: GuildCommand;
  hasOverrides: boolean;
}

const CommandRow = ({ guild, app, command, hasOverrides }: CommandRowProps) => {
  const { tryToLeave } = use(UnsavedChangesContext);
  const isDeveloper = useDeveloperMode();
  const Icon = isSlashCommand(command) ? SlashBoxIcon : PaperIcon;

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <CopyIdMenu label={intl.string(t.COPY_ID_COMMAND)} id={command.id} onClose={onClose} />
  ));

  return (
    <>
      <Clickable
        className={styles.command}
        onClick={() => tryToLeave(() => void serverSettingsModals.commandPermissions.open({ guild, app, command }))}
        onContextMenu={isDeveloper ? openContextMenu : undefined}
      >
        <div className={styles.name}>
          <Icon size="md" color="currentColor" className={styles.icon} />
          <Text variant="body-md/normal">{getCommandName(command)}</Text>
        </div>

        {hasOverrides && (
          <div className={styles.status}>
            <Text variant="body-md/normal">{intl.string(t.INTEGRATIONS_APPLICATION_COMMAND_STATUS_HAS_OVERRIDES)}</Text>
            <CircleInformationIcon size="sm" color="currentColor" className={styles.statusIcon} />
          </div>
        )}
      </Clickable>

      {contextMenu}
    </>
  );
};

/** Each command opens a modal for who can use it. */
export const CommandList = ({ guild, app }: { guild: Guild; app: IntegrationApp }) => {
  const { commands, ofCommands } = useCommandPermissions();
  const [query, setQuery] = useState('');

  if (!commands || commands.length === 0) {
    return (
      <Card className={styles.empty}>
        <Text variant="body-sm/normal" color="text-muted">
          {intl.string(commands ? t.INTEGRATIONS_APPLICATION_NO_COMMANDS : t.INTEGRATIONS_APPLICATION_COMMANDS_LOADING)}
        </Text>
      </Card>
    );
  }

  return (
    <SettingsCard
      title={intl.string(t.COMMANDS)}
      trailing={<SearchBar size="sm" query={query} onChange={setQuery} onClear={() => setQuery('')} />}
    >
      {findCommands(commands, query).map((command, index) => (
        <Fragment key={command.id}>
          {index > 0 && <Divider />}

          <CommandRow
            guild={guild}
            app={app}
            command={command}
            hasOverrides={Object.keys(ofCommands[command.id] ?? {}).length > 0}
          />
        </Fragment>
      ))}
    </SettingsCard>
  );
};
