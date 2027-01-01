import { isTextBased, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  ApplicationCommandType,
  LoadingDots,
  MenuControlItem,
  MenuGroup,
  MenuItem,
  MenuSearchControl,
  MenuSeparator,
  SendMessageIcon,
  type ScoredApplicationCommand,
} from 'discord-mana';
import { useMemo, useState } from 'react';
import { createAppIcons } from '@/features/commands/lib/createAppIcons';
import { sendCommand } from '@/features/commands/lib/sendCommand';
import { useUser } from '@/shared/hooks/useEntities';
import { useCommandSearch } from './useCommandSearch';
import { useManageAppItems } from './useManageAppItems';
import styles from './useCommandsItem.module.css';

interface CommandsItemOptions {
  type: typeof ApplicationCommandType.USER | typeof ApplicationCommandType.MESSAGE;

  /** The message or the user. */
  targetId: string;

  /** Where the answer comes. Without one there's no item. */
  channel: Channel | undefined;

  /** When that isn't the one of the channel, like in the settings of a server. */
  guildId?: string;
}

/** What apps can do with a message or a user, for its menu. Menus read their children, so this gives an item. */
export const useCommandsItem = ({ type, targetId, channel, guildId = channel?.guild_id }: CommandsItemOptions) => {
  const [query, setQuery] = useState('');
  const { commands, sections, frequent, isLoading } = useCommandSearch(channel, type, query);
  const icons = useMemo(() => createAppIcons(sections, guildId), [sections, guildId]);
  const user = useUser(type === ApplicationCommandType.USER ? targetId : undefined);
  const manageItems = useManageAppItems(user?.bot ? { bot: user, name: user.username } : undefined, guildId);

  if (!channel || (!isTextBased(channel) && manageItems.length === 0)) {
    return null;
  }

  const renderCommand = (command: ScoredApplicationCommand, hasAppIcon = true) => (
    <MenuItem
      key={command.id}
      id={command.id}
      label={command.displayName}
      iconLeft={hasAppIcon && command.section ? icons[command.section.id] : undefined}
      icon={SendMessageIcon}
      action={() => void sendCommand(channel, command, { targetId })}
    />
  );

  const search = (
    <MenuControlItem
      key="command-search"
      id="command-search"
      control={(props, ref) => (
        <MenuSearchControl
          {...props}
          ref={ref}
          query={query}
          placeholder={intl.string(t.SEARCH_COMMANDS)}
          onChange={setQuery}
        />
      )}
    />
  );

  const renderCommands = () => {
    if (isLoading) {
      return (
        <MenuItem
          id="menu-commands-placeholder"
          disabled
          render={() => (
            <div className={styles.loading}>
              <LoadingDots dotRadius={4} themed />
            </div>
          )}
        />
      );
    }

    if (commands.length === 0) {
      return (
        <>
          {query && search}
          {query && <MenuSeparator />}
          <MenuItem id="menu-commands-empty" label={intl.string(t.APPLICATION_COMMAND_NO_COMMANDS)} disabled />
        </>
      );
    }

    if (query) {
      return (
        <>
          {search}
          <MenuSeparator />
          {commands.map((command) => renderCommand(command))}
        </>
      );
    }

    return (
      <>
        {search}

        {frequent.length > 0 && (
          <MenuGroup label={intl.string(t.FREQUENTLY_USED_COMMANDS)}>
            {frequent.map((command) => renderCommand(command))}
          </MenuGroup>
        )}

        <MenuGroup label={intl.string(t.APPS)}>
          {sections.map(({ section, data }) => (
            <MenuItem key={section.id} id={section.id} label={section.name} iconLeft={icons[section.id]}>
              {data.map((command) => renderCommand(command, false))}
            </MenuItem>
          ))}
        </MenuGroup>
      </>
    );
  };

  return (
    <MenuItem id="apps" label={intl.string(t.APPS)} listClassName={styles.list}>
      {isTextBased(channel) && renderCommands()}
      {isTextBased(channel) && manageItems.length > 0 && <MenuSeparator key="separator" />}
      {manageItems}
    </MenuItem>
  );
};
