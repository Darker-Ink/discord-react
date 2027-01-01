import { escapeRegExp } from '@core/lib';
import { isHiddenEmojiLock, type EmojiLock } from '@core/permissions';
import type { CustomEmoji } from '@core/types';
import type { EmojiIndex, IndexedEmoji, UnicodeEmoji } from './emojiIndex';

export interface EmojiSearchOptions {
  /** See `getEmojiLock`. */
  getLock: (emoji: CustomEmoji) => EmojiLock | null;

  /** How recently the user picked an emoji, by id or name. `rankUses` has it. */
  getScore?: (key: string) => number;

  /** The most usable emojis to give back. */
  limit?: number;
}

export interface EmojiSearchResult<Unicode extends UnicodeEmoji> {
  usable: IndexedEmoji<Unicode>[];

  /** Ones that match, but need Nitro. */
  locked: IndexedEmoji<Unicode>[];
}

/** What the user's picks are saved under. */
export const getEmojiKey = (item: IndexedEmoji) => (item.type === 'custom' ? item.emoji.id : item.name);

const toPlain = (text: string) => text.toLowerCase().replaceAll(/[ _]/g, '');

const getNames = (item: IndexedEmoji) => (item.type === 'custom' ? [item.name] : item.emoji.names);

/** Words in names start after an underscore or with a capital letter. */
const createWordTest = (query: string) => {
  const word = RegExp(`(^|_|[A-Z])${escapeRegExp(query)}s?([A-Z]|_|$)`);

  return (name: string) => word.test(name) || word.test(name.toLowerCase());
};

const sortByMatch = <Item extends IndexedEmoji>(
  items: Item[],
  query: string,
  getScore: EmojiSearchOptions['getScore'],
) => {
  const isWord = createWordTest(query);

  const rank = (item: Item) => {
    const lower = item.name.toLowerCase();
    const match = 1 + (lower === query ? 4 : 0) + (isWord(item.name) ? 2 : 0) + (lower.startsWith(query) ? 1 : 0);

    return match * Math.max(1, (getScore?.(getEmojiKey(item)) ?? 0) / 100);
  };

  return items
    .map((item) => ({ item, rank: rank(item) }))
    .sort((a, b) => b.rank - a.rank || (a.item.name < b.item.name ? -1 : 1))
    .map(({ item }) => item);
};

/** Finds emojis by a part of their name, the best match first. */
export const searchEmojis = <Unicode extends UnicodeEmoji>(
  { all }: EmojiIndex<Unicode>,
  query: string,
  { getLock, getScore, limit }: EmojiSearchOptions,
): EmojiSearchResult<Unicode> => {
  const plain = toPlain(query);
  const usable: IndexedEmoji<Unicode>[] = [];
  const locked: IndexedEmoji<Unicode>[] = [];

  for (const item of all) {
    if (!getNames(item).some((name) => toPlain(name).includes(plain))) {
      continue;
    }

    const lock = item.type === 'custom' ? getLock(item.emoji) : null;

    if (lock === null) {
      usable.push(item);
    } else if (!isHiddenEmojiLock(lock) && lock !== 'unavailable') {
      locked.push(item);
    }
  }

  const sortedQuery = query.toLowerCase();

  return {
    usable: sortByMatch(usable, sortedQuery, getScore).slice(0, limit),
    locked: sortByMatch(locked, sortedQuery, getScore),
  };
};
