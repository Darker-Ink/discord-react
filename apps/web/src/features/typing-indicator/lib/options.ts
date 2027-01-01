import { TypingAnimation } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { SHOWN_SUGGESTIONS } from './shownSuggestions';
import { getSuggestionLabel } from './typingStyle';

const toOption = (value: number, label: string) => ({ id: String(value), value, label });

export const getAnimationOptions = () => [
  toOption(TypingAnimation.None, intl.string(t.NONE)),
  toOption(TypingAnimation.Pulse, intl.string(t.CUSTOM_TYPING_INDICATOR_ANIMATION_PULSE)),
  toOption(TypingAnimation.Ring, intl.string(t.CUSTOM_TYPING_INDICATOR_ANIMATION_RING)),
  toOption(TypingAnimation.Wave, intl.string(t.CUSTOM_TYPING_INDICATOR_ANIMATION_WAVE)),
];

/** The picked one is in the list, also when it isn't offered. */
export const getSuggestionOptions = (picked: number) => {
  const shown = SHOWN_SUGGESTIONS.includes(picked) ? SHOWN_SUGGESTIONS : [...SHOWN_SUGGESTIONS, picked];

  return shown.map((suggestion) => toOption(suggestion, intl.string(getSuggestionLabel(suggestion))));
};
