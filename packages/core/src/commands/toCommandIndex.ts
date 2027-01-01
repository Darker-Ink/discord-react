import type { Command, CommandApplication, CommandIndex } from '@core/types';

/** Names come in the user's language, next to the ones that the app gave. */
interface RawNames {
  name: string;
  name_default?: string;
  description?: string;
  description_default?: string;
}

interface RawOption extends RawNames {
  choices?: RawNames[];
  options?: RawOption[];
}

type RawCommand = RawOption & Record<string, unknown>;

export interface RawCommandIndex {
  applications: CommandApplication[];
  application_commands: RawCommand[];
  version?: string;
}

const splitNames = ({ name, name_default: ownName, description, description_default: ownDescription }: RawNames) => ({
  name: ownName ?? name,
  description: ownDescription ?? description ?? '',
  ...(ownName !== undefined && ownName !== name && { name_localized: name }),
  ...(ownDescription !== undefined && ownDescription !== description && { description_localized: description }),
});

const toOption = (option: RawOption): RawOption => ({
  ...option,
  ...splitNames(option),
  ...(option.choices && { choices: option.choices.map((choice) => ({ ...choice, ...splitNames(choice) })) }),
  ...(option.options && { options: option.options.map(toOption) }),
});

export const toCommandIndex = ({ applications, application_commands: commands }: RawCommandIndex): CommandIndex => ({
  applications,
  commands: commands.map((command) => toOption(command) as unknown as Command),
});
