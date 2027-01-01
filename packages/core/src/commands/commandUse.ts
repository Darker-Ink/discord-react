import { ApplicationCommandOptionType } from 'discord-api-types/v10';
import type { Command, CommandValue } from '@core/types';

const isSubcommand = ({ type }: CommandValue) => {
  return type === ApplicationCommandOptionType.Subcommand || type === ApplicationCommandOptionType.SubcommandGroup;
};

/** The names of the subcommand, from the group to the last one. */
export const getSubcommandPath = (values: CommandValue[] = []): string[] => {
  const next = values.find(isSubcommand);

  return next ? [next.name, ...getSubcommandPath(next.options)] : [];
};

/** The values themselves, without the subcommands around them. */
export const getInnerValues = (values: CommandValue[] = []): CommandValue[] => {
  const next = values.find(isSubcommand);

  return next ? getInnerValues(next.options) : values;
};

/** What a command is counted under in `rankUses` and `settings.recordUse`. Each subcommand has its own. */
export const getCommandUseKey = ({ id, guild_id: guildId }: Command, path: string[] = []) => {
  const key = [id, ...path].join('\0');

  return guildId ? `${key}:${guildId}` : key;
};
