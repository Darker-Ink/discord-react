import { intl, t } from '@discord/i18n';
import type { AutocompleteI18n } from 'discord-mana';

export const createAutocompleteText = (): AutocompleteI18n => ({
  MEMBERS: intl.string(t.MEMBERS),
  MEMBERS_MATCHING: (prefix) => intl.formatToPlainString(t.MEMBERS_MATCHING, { prefix }),
  ROLES: intl.string(t.ROLES),
  ROLES_MATCHING: (prefix) => intl.formatToPlainString(t.ROLES_MATCHING, { prefix }),
  CHANNELS: intl.string(t.CHANNELS),
  CHANNELS_MATCHING: (prefix) => intl.formatToPlainString(t.CHANNELS_MATCHING, { prefix }),
  TEXT_CHANNELS: intl.string(t.TEXT_CHANNELS),
  TEXT_CHANNELS_MATCHING: (prefix) => intl.formatToPlainString(t.TEXT_CHANNELS_MATCHING, { prefix }),
  EMOJI: intl.string(t.EMOJI),
  EMOJI_MATCHING: (prefix) => intl.formatToPlainString(t.EMOJI_MATCHING, { prefix }),
  REACTIONS_MATCHING: (prefix) => intl.formatToPlainString(t.REACTIONS_MATCHING, { prefix }),
  COMMANDS: intl.string(t.COMMANDS),
  COMMANDS_MATCHING: (prefix) => intl.formatToPlainString(t.COMMANDS_MATCHING, { prefix }),
  OPTIONS: intl.string(t.OPTIONS),
  OTHER_OPTIONS: intl.string(t.OTHER_OPTIONS),
  OPTIONS_MATCHING: (prefix) => intl.formatToPlainString(t.OPTIONS_MATCHING, { prefix }),
  REQUIRED_OPTIONS: intl.string(t.REQUIRED_OPTIONS),
  REQUIRED_OPTIONS_MATCHING: (prefix) => intl.formatToPlainString(t.REQUIRED_OPTIONS_MATCHING, { prefix }),
  MENTION_EVERYONE_AUTOCOMPLETE_DESCRIPTION: intl.string(t.MENTION_EVERYONE_AUTOCOMPLETE_DESCRIPTION),
  MENTION_HERE_AUTOCOMPLETE_DESCRIPTION: intl.string(t.MENTION_HERE_AUTOCOMPLETE_DESCRIPTION),
  MENTION_USERS_WITH_ROLE: intl.string(t.MENTION_USERS_WITH_ROLE),
  APPLICATION_COMMAND_AUTOCOMPLETE_FAILED: intl.string(t.APPLICATION_COMMAND_AUTOCOMPLETE_FAILED),
  APPLICATION_COMMAND_AUTOCOMPLETE_NO_OPTIONS: intl.string(t.APPLICATION_COMMAND_AUTOCOMPLETE_NO_OPTIONS),
});
