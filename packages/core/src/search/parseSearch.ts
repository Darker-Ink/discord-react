import type { SearchAuthorType, SearchFilters, SearchHas } from '@core/types';
import { escapeRegExp } from '@core/lib';
import { parseDate } from './parseDate';
import { ENGLISH_SEARCH_WORDS, type SearchWord, type SearchWords } from './searchWords';

/** A piece of what the user wrote, for its colors and suggestions. Together they're the whole text. */
export interface SearchPart {
  /** `name` is like `from:`, and `value` is what comes after it, when it makes sense. */
  kind: 'text' | 'name' | 'value';

  /** What it's about. Missing for normal text. */
  word?: SearchWord;

  text: string;
  start: number;
}

export interface ParseSearchOptions {
  /** By id, `@me` or username. Without a result it's normal text. */
  findUser: (name: string) => string | undefined;

  /** Channels can have the same name, so there can be more than one. */
  findChannels: (name: string) => string[];

  words?: SearchWords;

  /** For the names of months and weekdays. */
  locale?: string;
}

const USER = /^\s*(\d{17,20}|@me|[^@#:\s][^@#:]*#\d{4}|[\w.]{2,32})/i;
const QUOTED = /^\s*#?("(?:\\.|[^\\"])*"|\S+)/;
const WORD = /^\s*(\S+)/;

const unquote = (text: string) => (/^".+"$/.test(text) ? text.slice(1, -1).replaceAll(/\\(.)/g, '$1') : text);

/** Lists get longer, and dates and the rest take the last one. */
const addFilters = (filters: SearchFilters, added: SearchFilters): SearchFilters => {
  const merged = Object.entries(added).map(([name, value]) => {
    const known = filters[name as keyof SearchFilters];

    return [name, Array.isArray(known) && Array.isArray(value) ? [...new Set([...known, ...value])] : value];
  });

  return { ...filters, ...Object.fromEntries(merged) };
};

/** Finds what Discord calls a translated word. With a `-` in front it's the opposite. */
const findKind = (text: string, kinds: Record<string, string>) => {
  const [, minus, name] = /^(-?)(.*)$/.exec(text.toLowerCase()) ?? [];
  const kind = Object.keys(kinds).find((key) => kinds[key]?.toLowerCase() === name);

  return kind && `${minus}${kind}`;
};

type ReadValue = (value: string, options: ParseSearchOptions & { words: SearchWords }) => SearchFilters | undefined;

/** What a value does, or nothing when it makes no sense. */
const READERS: Record<SearchWord, ReadValue> = {
  from: (value, { findUser }) => {
    const userId = findUser(value);

    return userId ? { authorIds: [userId] } : undefined;
  },

  mentions: (value, { findUser }) => {
    const userId = findUser(value);

    return userId ? { mentionIds: [userId] } : undefined;
  },

  in: (value, { findChannels }) => {
    const channelIds = findChannels(unquote(value));

    return channelIds.length > 0 ? { channelIds } : undefined;
  },

  has: (value, { words }) => {
    const kind = findKind(value, words.has);

    return kind ? { has: [kind as SearchHas] } : undefined;
  },

  authorType: (value, { words }) => {
    const kind = findKind(value, words.authorTypes);

    return kind ? { authorTypes: [kind as SearchAuthorType] } : undefined;
  },

  pinned: (value) => (/^(true|false)$/i.test(value) ? { isPinned: value.toLowerCase() === 'true' } : undefined),

  linkFrom: (value) => ({ linkHosts: [value] }),
  fileType: (value) => ({ fileTypes: [value] }),
  fileName: (value) => ({ fileNames: [value] }),

  before: (value, { words, locale }) => {
    const range = parseDate(value, words, locale);

    return range && { until: range.start };
  },

  during: (value, { words, locale }) => {
    const range = parseDate(value, words, locale);

    return range && { from: range.start, until: range.end };
  },

  after: (value, { words, locale }) => {
    const range = parseDate(value, words, locale);

    return range && { from: range.end };
  },
};

const getValuePattern = (word: SearchWord) => {
  if (word === 'from' || word === 'mentions') {
    return USER;
  }

  return word === 'in' ? QUOTED : WORD;
};

const createNamePattern = ({ names }: SearchWords) => {
  const all = Object.values(names).flat();

  return new RegExp(`(?<=^|\\s)(${all.map(escapeRegExp).join('|')}):`, 'gi');
};

const findWord = ({ names }: SearchWords, name: string) => {
  const words = Object.keys(names) as SearchWord[];

  return words.find((word) => names[word].some((other) => other.toLowerCase() === name.toLowerCase()));
};

/** Reads a search like `hello from: someone has: link`. */
export const parseSearch = (text: string, options: ParseSearchOptions) => {
  const { words = ENGLISH_SEARCH_WORDS } = options;
  const names = createNamePattern(words);
  const parts: SearchPart[] = [];

  let filters: SearchFilters = {};
  let position = 0;

  const add = (kind: SearchPart['kind'], end: number, word?: SearchWord) => {
    if (end > position) {
      parts.push({ kind, word, text: text.slice(position, end), start: position });
      position = end;
    }
  };

  for (let match = names.exec(text); match; match = names.exec(text)) {
    const word = findWord(words, match[1] ?? '');

    if (word) {
      add('text', match.index);
      add('name', names.lastIndex, word);

      const [whole = '', value = ''] = getValuePattern(word).exec(text.slice(position)) ?? [];
      const added = value ? READERS[word](value, { ...options, words }) : undefined;

      if (added) {
        filters = addFilters(filters, added);
        add('value', position + whole.length, word);
      }

      names.lastIndex = position;
    }
  }

  add('text', text.length);

  const content = parts
    .filter(({ kind }) => kind === 'text')
    .map((part) => part.text.trim())
    .filter(Boolean)
    .join(' ');

  return { parts, filters: content ? { ...filters, content } : filters };
};
