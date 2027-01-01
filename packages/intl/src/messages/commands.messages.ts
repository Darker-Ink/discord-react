import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './commands' };

export default defineMessages({
  APPLICATION_COMMAND_FILE_ATTACHMENT: 'Please attach a file',
  APPLICATION_COMMAND_FILE_ATTACHMENT_UPLOAD_PROMPT: 'Drag and drop or click to upload file',
  APPLICATION_COMMAND_FILE_ATTACHMENT_UPLOAD_PROMPT_WITH_TYPES: 'Drag and drop or click to upload {types} file',
  COMMANDS_OPTIONAL_COUNT: '+{count} optional',
  COMMANDS_OPTIONAL_COUNT_REMAINING: '+{count} more',
  COMMANDS_OPTION_COUNT: '+{count, plural, one {# option} other {# options}}',
  COMMAND_SECTION_BUILT_IN_NAME: 'Built-In',
  COMMAND_VALIDATION_BOOLEAN_ERROR: 'Pick either true or false.',
  COMMAND_VALIDATION_CHANNEL_ERROR: 'Not a valid channel.',
  COMMAND_VALIDATION_CHOICE_ERROR: 'Not a valid choice.',
  COMMAND_VALIDATION_GENERAL_ERROR: 'Not a valid value.',
  COMMAND_VALIDATION_INTEGER_ERROR: 'Input a valid integer.',
  COMMAND_VALIDATION_MENTIONABLE_ERROR: 'Not a valid user or role.',
  COMMAND_VALIDATION_NUMBER_ERROR: 'Input a valid number.',
  COMMAND_VALIDATION_NUMBER_MAXIMUM_ERROR: 'Enter a number less than or equal to {maximum}.',
  COMMAND_VALIDATION_NUMBER_MINIMUM_ERROR: 'Enter a number greater than or equal to {minimum}.',
  COMMAND_VALIDATION_NUMBER_RANGE_ERROR: 'Enter a number between {minimum} and {maximum}.',
  COMMAND_VALIDATION_REQUIRED_ERROR: 'This option is required. Specify a value.',
  COMMAND_VALIDATION_ROLE_ERROR: 'Not a valid role.',
  COMMAND_VALIDATION_STRING_EXACT_RANGE_ERROR: 'Enter {value} characters.',
  COMMAND_VALIDATION_STRING_MAXIMUM_ERROR: 'Enter {maximum} or fewer characters.',
  COMMAND_VALIDATION_STRING_MINIMUM_ERROR: 'Enter {minimum} or more characters.',
  COMMAND_VALIDATION_STRING_RANGE_ERROR: 'Enter between {minimum} and {maximum} characters.',
  COMMAND_VALIDATION_USER_ERROR: 'Not a valid user.',
  FREQUENTLY_USED: 'Frequently Used',
});
