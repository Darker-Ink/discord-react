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

const splitName = ({ name, name_default: ownName }: RawNames) => ({
  name: ownName ?? name,

  // Discord's client also has it when it's the same.
  ...(name !== ownName && { name_localized: name }),
});

const splitNames = ({ description, description_default: ownDescription, ...names }: RawNames) => ({
  ...splitName(names),
  description: ownDescription ?? description ?? '',
  ...(description !== ownDescription && { description_localized: description }),
});

const toOption = (option: RawOption): RawOption => ({
  ...option,
  ...splitNames(option),
  ...(option.choices && { choices: option.choices.map((choice) => ({ ...choice, ...splitName(choice) })) }),
  ...(option.options && { options: option.options.map(toOption) }),
});

export const toCommandIndex = ({ applications, application_commands: commands }: RawCommandIndex): CommandIndex => ({
  applications,
  commands: commands.map((command) => toOption(command) as unknown as Command),
});
