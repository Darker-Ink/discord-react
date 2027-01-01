import type { CommandValue, UsedCommand } from '@discord/core';
import { ApplicationCommandOptionType } from 'discord-mana';
import { putCommandIntoEditor } from '@/features/composer/lib/openEditors';
import { findCommand } from './findCommand';

/** When a used command is copied, this is where it is. Discord uses the same. */
export const USED_COMMAND_FORMAT = 'application/x-discord-interaction-data';

const SUBCOMMANDS: number[] = [
  ApplicationCommandOptionType.SUB_COMMAND_GROUP,
  ApplicationCommandOptionType.SUB_COMMAND,
];

/** The key of the subcommand that was used, and what was filled in for it. */
const unpack = (key: string, values: CommandValue[] = []): { key: string; values: CommandValue[] } => {
  const subcommand = values.find(({ type }) => SUBCOMMANDS.includes(type));

  return subcommand ? unpack(`${key}\0${subcommand.name}`, subcommand.options) : { key, values };
};

/** Puts a command that was used before in the input again, like it was filled in. Tells if it's still there. */
export const recallCommand = (channelId: string, used: UsedCommand) => {
  const { key, values } = unpack(used.id, used.options);
  const found = findCommand(channelId, key);

  if (!found) {
    return false;
  }

  const kept = values.flatMap(({ name, type, value }) => {
    const option = found.command.options?.find((candidate) => candidate.name === name);
    const isFile = (type as number) === ApplicationCommandOptionType.ATTACHMENT;

    return value === undefined || isFile || option?.autocomplete ? [] : [[name, { value }] as const];
  });

  putCommandIntoEditor(channelId, found.command, found.section, Object.fromEntries(kept));

  return true;
};
