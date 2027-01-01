import { createContext, useContext, type ReactNode } from 'react';

// Strings that picking and filling in a command renders, in the client's en-US wording. Apps can provide translations
// through CommandsI18nContext.
export const DEFAULT_COMMANDS_I18N = {
  /** How numbers are written and read. */
  LOCALE: 'en-US',
  CLOSE: 'Close',
  OKAY: 'Okay',
  COMMAND_SECTION_BUILT_IN_NAME: 'Built-In',
  FREQUENTLY_USED: 'Frequently Used',
  COMMANDS_NO_PERMISSION: (applicationName: string): ReactNode => (
    <>
      You don&apos;t have permission to use any commands from <strong>{applicationName}</strong>
    </>
  ),
  OPTIONAL: 'Optional',
  COMMANDS_OPTIONAL_COUNT: (count: number) => `+${count} optional`,
  COMMANDS_OPTIONAL_COUNT_REMAINING: (count: number) => `+${count} more`,
  COMMANDS_OPTION_COUNT: (count: number) => `+${count} ${count === 1 ? 'option' : 'options'}`,
  APPLICATION_COMMAND_FILE_ATTACHMENT: 'Please attach a file',
  APPLICATION_COMMAND_FILE_ATTACHMENT_UPLOAD_PROMPT: 'Drag and drop or click to upload file',
  APPLICATION_COMMAND_FILE_ATTACHMENT_UPLOAD_PROMPT_WITH_TYPES: (types: string) =>
    `Drag and drop or click to upload ${types} file`,
  UPLOAD_AREA_INVALID_FILE_TYPE_TITLE: 'Invalid file type',
  INTERACTION_FILE_TYPE_ERROR_BODY: (types: string) => `File must be ${types}.`,
  INTERACTION_FILE_TYPE_IMAGE: 'image',
  INTERACTION_FILE_TYPE_VIDEO: 'video',
  INTERACTION_FILE_TYPE_AUDIO: 'audio',
  /** "image, .pdf, or .txt" */
  FILE_TYPE_LIST: (types: string[]) => new Intl.ListFormat('en-US', { type: 'disjunction' }).format(types),
  COMMAND_VALIDATION_REQUIRED_ERROR: 'This option is required. Specify a value.',
  COMMAND_VALIDATION_CHOICE_ERROR: 'Not a valid choice.',
  COMMAND_VALIDATION_BOOLEAN_ERROR: 'Pick either true or false.',
  COMMAND_VALIDATION_CHANNEL_ERROR: 'Not a valid channel.',
  COMMAND_VALIDATION_INTEGER_ERROR: 'Input a valid integer.',
  COMMAND_VALIDATION_NUMBER_ERROR: 'Input a valid number.',
  COMMAND_VALIDATION_ROLE_ERROR: 'Not a valid role.',
  COMMAND_VALIDATION_USER_ERROR: 'Not a valid user.',
  COMMAND_VALIDATION_MENTIONABLE_ERROR: 'Not a valid user or role.',
  COMMAND_VALIDATION_GENERAL_ERROR: 'Not a valid value.',
  COMMAND_VALIDATION_NUMBER_RANGE_ERROR: (minimum: string, maximum: string) =>
    `Enter a number between ${minimum} and ${maximum}.`,
  COMMAND_VALIDATION_NUMBER_MINIMUM_ERROR: (minimum: string) => `Enter a number greater than or equal to ${minimum}.`,
  COMMAND_VALIDATION_NUMBER_MAXIMUM_ERROR: (maximum: string) => `Enter a number less than or equal to ${maximum}.`,
  COMMAND_VALIDATION_STRING_EXACT_RANGE_ERROR: (value: string) => `Enter ${value} characters.`,
  COMMAND_VALIDATION_STRING_RANGE_ERROR: (minimum: string, maximum: string) =>
    `Enter between ${minimum} and ${maximum} characters.`,
  COMMAND_VALIDATION_STRING_MINIMUM_ERROR: (minimum: string) => `Enter ${minimum} or more characters.`,
  COMMAND_VALIDATION_STRING_MAXIMUM_ERROR: (maximum: string) => `Enter ${maximum} or fewer characters.`,
};

export type CommandsI18n = typeof DEFAULT_COMMANDS_I18N;

export const CommandsI18nContext = createContext<CommandsI18n>(DEFAULT_COMMANDS_I18N);

CommandsI18nContext.displayName = 'CommandsI18nContext';

export const useCommandsI18n = () => useContext(CommandsI18nContext);
