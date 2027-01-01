import type { GuildCommand } from '@discord/core';
import { ApplicationCommandType } from 'discord-api-types/v10';

export const isSlashCommand = ({ type }: GuildCommand) => type === ApplicationCommandType.ChatInput;

/** How people see it, with the slash if it's typed. */
export const getCommandName = (command: GuildCommand) => {
  const name = command.name_localized ?? command.name;

  return isSlashCommand(command) ? `/${name}` : name;
};
