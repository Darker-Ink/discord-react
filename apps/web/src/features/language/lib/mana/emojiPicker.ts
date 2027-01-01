import { intl, t } from '@discord/i18n';
import type { EmojiPickerI18n } from 'discord-mana';

export const createEmojiPickerText = (): EmojiPickerI18n => ({
  SEARCH_PLACEHOLDER: intl.string(t.SEARCH_FOR_EMOJI),
  SEARCH_REACTION_PLACEHOLDER: intl.string(t.SEARCH_FOR_REACTION),
  SEARCH_EMOJI: intl.string(t.SEARCH_EMOJIS),
  ADD_EMOJI: intl.string(t.ADD_EMOJI),
  FREQUENTLY_USED: intl.string(t.EMOJI_CATEGORY_RECENT),
  FAVORITES: intl.string(t.CATEGORY_FAVORITE),
  CATEGORY_NAMES: {
    people: intl.string(t.EMOJI_CATEGORY_PEOPLE),
    nature: intl.string(t.EMOJI_CATEGORY_NATURE),
    food: intl.string(t.EMOJI_CATEGORY_FOOD),
    activity: intl.string(t.EMOJI_CATEGORY_ACTIVITY),
    travel: intl.string(t.EMOJI_CATEGORY_TRAVEL),
    objects: intl.string(t.EMOJI_CATEGORY_OBJECTS),
    symbols: intl.string(t.EMOJI_CATEGORY_SYMBOLS),
    flags: intl.string(t.EMOJI_CATEGORY_FLAGS),
  },
  SCROLL_TO_UNICODE_EMOJI: intl.string(t.EMOJI_PICKER_SCROLL_TO_UNICODE_A11Y_LABEL),
  SKIN_TONE_NONE: intl.string(t.EMOJI_MODIFIER_NONE),
  SKIN_TONES: [
    intl.string(t.EMOJI_MODIFIER_LIGHT_SKIN_TONE),
    intl.string(t.EMOJI_MODIFIER_MEDIUM_LIGHT_SKIN_TONE),
    intl.string(t.EMOJI_MODIFIER_MEDIUM_SKIN_TONE),
    intl.string(t.EMOJI_MODIFIER_MEDIUM_DARK_SKIN_TONE),
    intl.string(t.EMOJI_MODIFIER_DARK_SKIN_TONE),
  ],
  SELECT_SKIN_TONE: (skinTone) => intl.formatToPlainString(t.EMOJI_MODIFIER_MENU_BUTTON_WITH_VALUE, { skinTone }),
  NO_SEARCH_RESULTS: intl.string(t.NO_EMOJI_SEARCH_RESULTS),
  RESULTS_UPDATED: intl.string(t.SEARCH_RESULTS_UPDATED),
  EMOJI_FAVORITED: (names) => intl.formatToPlainString(t.EMOJI_NAMES_WITH_FAVORITED, { names }),
  EMOJI_IN_FAVORITES: (names) => intl.formatToPlainString(t.EMOJI_IS_FAVORITE_ARIA_LABEL, { names }),
  EMOJI_FROM_GUILD: (names, guildName) => intl.formatToPlainString(t.EMOJI_FROM_GUILD_LABEL, { names, guildName }),
  FROM_GUILD: (guildName) => intl.format(t.EMOJI_FROM_GUILD, { guildName }),
});
