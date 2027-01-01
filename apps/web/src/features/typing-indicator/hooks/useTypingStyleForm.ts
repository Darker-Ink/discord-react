import { TypingAnimation, TypingSuggestion, type TypingEmoji, type TypingStyle } from '@discord/core';
import type { EmojiPickerGuild } from 'discord-mana';
import { useState } from 'react';
import { useStore } from 'zustand';
import { pickRandomStyle } from '@/features/typing-indicator/lib/pickRandomStyle';
import { unsavedStyleStore } from '@/features/typing-indicator/lib/saveTypingStyle';
import { DEFAULT_STYLE, EMOJI_COUNT, hasOwnEmojis, isSameStyle } from '@/features/typing-indicator/lib/typingStyle';
import { useCurrentUser } from '@/shared/hooks/useEntities';

interface FormValues {
  /** Null for an empty one. */
  slots: (TypingEmoji | null)[];

  animation: number;
  suggestion: number;
}

const NO_EMOJIS: FormValues['slots'] = Array.from({ length: EMOJI_COUNT }, () => null);

const toValues = (style: TypingStyle): FormValues => ({
  slots: hasOwnEmojis(style) ? style.emojis! : NO_EMOJIS,
  animation: style.animation ?? TypingAnimation.None,
  suggestion: style.typing_suggestion ?? TypingSuggestion.Typing,
});

const toStyle = ({ slots, animation, suggestion }: FormValues): TypingStyle => {
  const emojis = slots.filter((emoji) => emoji !== null);

  // One or two emoji don't count yet.
  return { emojis: emojis.length === EMOJI_COUNT ? emojis : [], animation, typing_suggestion: suggestion };
};

/** What's filled in for the user's own typing indicator. */
export const useTypingStyleForm = () => {
  const user = useCurrentUser();
  const unsaved = useStore(unsavedStyleStore, ({ style }) => style);
  const saved = unsaved ?? user?.typing_indicator_style ?? DEFAULT_STYLE;
  const [lastSaved, setLastSaved] = useState(saved);
  const [values, setValues] = useState(() => toValues(saved));
  const style = toStyle(values);

  // It was changed on another device, or couldn't be saved. What the user changed since stays.
  if (!isSameStyle(saved, lastSaved)) {
    setLastSaved(saved);

    if (isSameStyle(style, lastSaved)) {
      setValues(toValues(saved));
    }
  }

  const change = (changes: Partial<FormValues>) => setValues((before) => ({ ...before, ...changes }));

  return {
    ...values,
    style,
    hasAllEmojis: hasOwnEmojis(style),

    /** The first one fills the empty ones too. */
    setEmoji: (index: number, emoji: TypingEmoji) => {
      setValues((before) => ({
        ...before,
        slots: before.slots.map((current, slot) => (slot === index || current === null ? emoji : current)),
      }));
    },

    setAnimation: (animation: number) => change({ animation }),
    setSuggestion: (suggestion: number) => change({ suggestion }),
    resetEmojis: () => change({ slots: NO_EMOJIS, animation: TypingAnimation.None }),
    reset: () => setValues(toValues(DEFAULT_STYLE)),

    surprise: (guilds: EmojiPickerGuild[]) => {
      const { emojis, animation, suggestion } = pickRandomStyle(guilds);

      setValues({ slots: emojis, animation, suggestion });
    },
  };
};
