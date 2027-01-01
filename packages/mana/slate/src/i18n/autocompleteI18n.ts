import { createContext, useContext } from 'react';

// Strings the chat input's suggestions render, in the client's en-US wording. Apps can provide translations through
// AutocompleteI18nContext.
export const DEFAULT_AUTOCOMPLETE_I18N = {
  MEMBERS: 'Members',
  MEMBERS_MATCHING: (prefix: string) => `Members matching ${prefix}`,
  ROLES: 'Roles',
  ROLES_MATCHING: (prefix: string) => `Roles matching ${prefix}`,
  CHANNELS: 'Channels',
  CHANNELS_MATCHING: (prefix: string) => `Channels matching ${prefix}`,
  TEXT_CHANNELS: 'Text Channels',
  TEXT_CHANNELS_MATCHING: (prefix: string) => `Text channels matching ${prefix}`,
  EMOJI: 'Emoji',
  EMOJI_MATCHING: (prefix: string) => `Emoji matching ${prefix}`,
  REACTIONS_MATCHING: (prefix: string) => `Add reaction ${prefix}`,
  COMMANDS: 'Commands',
  COMMANDS_MATCHING: (prefix: string) => `Commands matching ${prefix}`,
  OPTIONS: 'Options',
  OTHER_OPTIONS: 'Other options',
  OPTIONS_MATCHING: (prefix: string) => `Options matching ${prefix}`,
  REQUIRED_OPTIONS: 'Required options',
  REQUIRED_OPTIONS_MATCHING: (prefix: string) => `Required options matching ${prefix}`,
  MENTION_EVERYONE_AUTOCOMPLETE_DESCRIPTION: 'Notify everyone who has permission to view this channel.',
  MENTION_HERE_AUTOCOMPLETE_DESCRIPTION: 'Notify everyone online who has permission to view this channel.',
  MENTION_USERS_WITH_ROLE: 'Notify users with this role who have permission to view this channel.',
  APPLICATION_COMMAND_AUTOCOMPLETE_FAILED: 'Loading options failed',
  APPLICATION_COMMAND_AUTOCOMPLETE_NO_OPTIONS: 'No options match your search',
  SCROLL_LEFT: 'Scroll left',
  SCROLL_RIGHT: 'Scroll right',
};

export type AutocompleteI18n = typeof DEFAULT_AUTOCOMPLETE_I18N;

export const AutocompleteI18nContext = createContext<AutocompleteI18n>(DEFAULT_AUTOCOMPLETE_I18N);

AutocompleteI18nContext.displayName = 'AutocompleteI18nContext';

export const useAutocompleteI18n = () => useContext(AutocompleteI18nContext);
