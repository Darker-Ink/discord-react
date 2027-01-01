import { TypingAnimation, TypingSuggestion, type TypingEmoji, type TypingStyle } from '@discord/core';
import { t } from '@discord/i18n';

export const EMOJI_COUNT = 3;

/** How it looks for everyone who didn't change theirs. */
export const DEFAULT_STYLE: Required<TypingStyle> = {
  emojis: [],
  animation: TypingAnimation.None,
  typing_suggestion: TypingSuggestion.Typing,
};

/** Without all of them, the dots show. */
export const hasOwnEmojis = ({ emojis = [] }: TypingStyle) => emojis.length === EMOJI_COUNT;

export const getEmojiKey = ({ custom_emoji_id: id, unicode_emoji: character }: TypingEmoji) => id ?? character ?? '';

/** What Discord saves: null in place of the default, and nothing that it finds out itself. */
export const toSavedStyle = (style: TypingStyle | null | undefined): Required<TypingStyle> | null => {
  const {
    emojis = [],
    animation = TypingAnimation.None,
    typing_suggestion: text = TypingSuggestion.Typing,
  } = style ?? {};

  if (emojis.length === 0 && animation === TypingAnimation.None && text === TypingSuggestion.Typing) {
    return null;
  }

  return {
    emojis: emojis.map(({ custom_emoji_id: id, unicode_emoji: character }) => {
      return id ? { custom_emoji_id: id } : { unicode_emoji: character };
    }),

    animation,
    typing_suggestion: text,
  };
};

export const isSameStyle = (a: TypingStyle | null | undefined, b: TypingStyle | null | undefined) => {
  return JSON.stringify(toSavedStyle(a)) === JSON.stringify(toSavedStyle(b));
};

const SUGGESTIONS = {
  [TypingSuggestion.Typing]: {
    label: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_DEFAULT,
    text: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_DEFAULT_W_NAME,
  },
  [TypingSuggestion.Yapping]: {
    label: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_YAPPING,
    text: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_YAPPING_W_NAME,
  },
  [TypingSuggestion.Venting]: {
    label: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_VENTING,
    text: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_VENTING_W_NAME,
  },
  [TypingSuggestion.Oversharing]: {
    label: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_OVERSHARING,
    text: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_OVERSHARING_W_NAME,
  },
  [TypingSuggestion.Barking]: {
    label: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_BARKING,
    text: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_BARKING_W_NAME,
  },
  [TypingSuggestion.Babbling]: {
    label: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_BABBLING,
    text: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_BABBLING_W_NAME,
  },
  [TypingSuggestion.Daydreaming]: {
    label: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_DAYDREAMING,
    text: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_DAYDREAMING_W_NAME,
  },
  [TypingSuggestion.Meowing]: {
    label: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_MEOWING,
    text: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_MEOWING_W_NAME,
  },
  [TypingSuggestion.Purring]: {
    label: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_PURRING,
    text: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_PURRING_W_NAME,
  },
  [TypingSuggestion.Chirping]: {
    label: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_CHIRPING,
    text: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_CHIRPING_W_NAME,
  },
  [TypingSuggestion.Keysmashing]: {
    label: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_KEYSMASHING,
    text: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_KEYSMASHING_W_NAME,
  },
  [TypingSuggestion.Thinking]: {
    label: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_THINKING,
    text: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_THINKING_W_NAME,
  },
  [TypingSuggestion.Squeaking]: {
    label: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_SQUEAKING,
    text: t.CUSTOM_TYPING_INDICATOR_SUGGESTION_PRESET_SQUEAKING_W_NAME,
  },
};

const getSuggestion = (suggestion: number = TypingSuggestion.Typing) => {
  return SUGGESTIONS[suggestion as keyof typeof SUGGESTIONS] ?? SUGGESTIONS[TypingSuggestion.Typing];
};

/** "is yapping...", for the list of texts. */
export const getSuggestionLabel = (suggestion: number) => getSuggestion(suggestion).label;

/** "**Nelly** is yapping..." */
export const getTypingMessage = ({ typing_suggestion: suggestion }: TypingStyle) => getSuggestion(suggestion).text;
