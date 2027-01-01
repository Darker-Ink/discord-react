import { BUILT_IN_COMMANDS, isTextCommand, type BuiltInName, type BuiltInOption } from '@discord/core';
import { intl } from '@discord/i18n';
import {
  ApplicationCommandInputType,
  ApplicationCommandType,
  BuiltInSectionId,
  type ApplicationCommand,
  type ApplicationCommandOption,
  type ApplicationCommandOptionType,
} from 'discord-mana';
import { BUILT_IN_TEXTS } from './builtInTexts';

/** These go on to another channel, so its limit counts for them. */
const LIMITED: Partial<Record<BuiltInName, string>> = { thread: 'message', msg: 'message', schedule: 'message' };

const createOption = (name: BuiltInName, option: BuiltInOption, messageLimit: number): ApplicationCommandOption => {
  const { description, getChoices } = BUILT_IN_TEXTS[name].options[option.name];
  const text = intl.string(description);

  return {
    name: option.name,
    displayName: option.name,
    type: option.type as number as ApplicationCommandOptionType,
    description: text,
    displayDescription: text,
    required: option.isRequired,
    maxLength: LIMITED[name] === option.name ? messageLimit : option.maxLength,
    choices: getChoices?.().map(({ label, value }) => ({ name: label, displayName: label, value })),
  };
};

/** What they find is picked from a list, they're never sent themselves. */
const FINDERS: ReadonlySet<BuiltInName> = new Set(['gif', 'sticker']);

const getInputType = (name: BuiltInName) => {
  if (FINDERS.has(name)) {
    return ApplicationCommandInputType.BUILT_IN_INTEGRATION;
  }

  return isTextCommand(name) ? ApplicationCommandInputType.BUILT_IN_TEXT : ApplicationCommandInputType.BUILT_IN;
};

/** One of Discord's own commands, the way the input wants it. In the language of the moment. */
export const createBuiltInCommand = (name: BuiltInName, messageLimit: number): ApplicationCommand => {
  const { id, options } = BUILT_IN_COMMANDS[name];
  const description = intl.string(BUILT_IN_TEXTS[name].description);

  return {
    id,
    untranslatedName: name,
    displayName: name,
    untranslatedDescription: description,
    displayDescription: description,
    applicationId: BuiltInSectionId.BUILT_IN,
    type: ApplicationCommandType.CHAT,
    inputType: getInputType(name),
    options: options.map((option) => createOption(name, option, messageLimit)),
  };
};
