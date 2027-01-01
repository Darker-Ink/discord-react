import type { Sticker } from '@core/types';
import { toSearchable } from './toSearchable';

/** What a word can be found in, and how much that says. */
const WEIGHTS = { name: 11, group: 8, emoji: 6, tag: 1 };

const MATCHES = { same: 10, start: 7, part: 5 };

export interface SearchableSticker {
  sticker: Sticker;

  /** The name of its server or pack. */
  groupName: string;
}

export interface StickerSearchOptions {
  /** The emoji that a sticker's tag stands for, in all skin tones. Typing one suggests its stickers. */
  getTagEmojis?: (tag: string) => string[];

  /** How recently the user sent a sticker, by id. `rankUses` has it. */
  getScore?: (stickerId: string) => number;

  /** For suggestions while typing: only what's the same as the whole text counts. */
  isExact?: boolean;
}

const match = (text: string, query: string) => {
  const searchable = toSearchable(text);

  if (searchable === query) {
    return MATCHES.same;
  }

  if (searchable.startsWith(query)) {
    return MATCHES.start;
  }

  return searchable.includes(query) ? MATCHES.part : 0;
};

/** Finds stickers by their name, tag, emoji, and server or pack. The best match is first. */
export const searchStickers = (
  stickers: SearchableSticker[],
  text: string,
  { getTagEmojis, getScore, isExact = false }: StickerSearchOptions = {},
): Sticker[] => {
  const query = toSearchable(text);

  if (query === '') {
    return [];
  }

  const accept = (value: number, lowest = 0) => (value > lowest && (!isExact || value === MATCHES.same) ? value : 0);

  const rank = ({ sticker, groupName }: SearchableSticker) => {
    const emojis = getTagEmojis?.(sticker.tags) ?? [];

    const best = Math.max(
      accept(match(sticker.name, query)) * WEIGHTS.name,
      accept(match(groupName, query)) * WEIGHTS.group,

      // A part in the middle of these says nothing.
      accept(match(sticker.tags, query), MATCHES.part) * WEIGHTS.tag,
      (emojis.includes(text) ? MATCHES.same : 0) * WEIGHTS.emoji,
    );

    return best * Math.max(1, (getScore?.(sticker.id) ?? 0) / 100);
  };

  return stickers
    .map((item) => ({ sticker: item.sticker, rank: rank(item) }))
    .filter((item) => item.rank > 0)
    .sort((a, b) => b.rank - a.rank)
    .map(({ sticker }) => sticker);
};
