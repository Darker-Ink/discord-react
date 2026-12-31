import type { ReactionEmoji } from '@discord-react/core';
import type { EmojiPickerEmojiReference } from 'discord-mana';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

interface UsedEmoji extends EmojiPickerEmojiReference {
  animated?: boolean;
  count: number;
}

/** By id, or the emoji itself when it's a normal one. */
export const emojiUsageStore = createStore<Record<string, UsedEmoji>>()(
  persist(() => ({}), {
    name: 'discord-react:emoji-usage',
    storage: createJSONStorage(() => localStorage),
  }),
);

/** Call it when the user sends or reacts with an emoji. */
export const recordEmoji = ({ id, name, animated }: ReactionEmoji) => {
  if (!name) {
    return;
  }

  const key = id ?? name;

  emojiUsageStore.setState((used) => ({
    [key]: { id, name, animated: animated ?? false, count: (used[key]?.count ?? 0) + 1 },
  }));
};

/** The most used first. */
export const getFrequentEmojis = (used: Record<string, UsedEmoji>): UsedEmoji[] => {
  return Object.values(used).sort((a, b) => b.count - a.count);
};
