export type MediaKind = 'link' | 'embed' | 'poll' | 'file' | 'video' | 'image' | 'sound' | 'sticker' | 'forward';
export type AuthorType = 'user' | 'bot' | 'webhook';
export type DateRelation = 'before' | 'after' | 'during';

export interface DateFilter {
  id: string;
  relation: DateRelation;
  date: Date;
}

export interface SearchFilters {
  /** User ids. */
  from: string[];

  /** Channel ids. */
  in: string[];

  has: MediaKind[];

  /** User ids. */
  mentions: string[];

  dates: DateFilter[];
  authorTypes: AuthorType[];
  pinned: boolean | null;
}

export const NO_FILTERS: SearchFilters = {
  from: [],
  in: [],
  has: [],
  mentions: [],
  dates: [],
  authorTypes: [],
  pinned: null,
};

export const MAX_DATES = 4;

/** Discord's first day. */
export const FIRST_DATE = new Date(2015, 4, 15);

export const createDateFilter = (): DateFilter => ({ id: crypto.randomUUID(), relation: 'before', date: new Date() });

export const countFilters = ({ pinned, ...lists }: SearchFilters) => {
  const count = Object.values(lists).reduce((total, list) => total + list.length, 0);

  return pinned === null ? count : count + 1;
};

const serialize = ({ dates, ...others }: SearchFilters) => {
  return JSON.stringify({ ...others, dates: dates.map(({ relation, date }) => [relation, date.toDateString()]) });
};

export const areFiltersEqual = (a: SearchFilters, b: SearchFilters) => serialize(a) === serialize(b);

/** A search is one line of text with all filters in it, and Discord takes no more than this. */
const MAX_QUERY_LENGTH = 512;

/** "2026-12-31" */
const DATE_LENGTH = 10;

const FILTER_NAMES = {
  from: 'from:',
  in: 'in:',
  has: 'has:',
  mentions: 'mentions:',
  authorTypes: 'authorType:',
} as const;

/** Whether everything fits in one search. `getName` gives the name of a person or channel. */
export const isSearchTooLong = (filters: SearchFilters, getName: (id: string) => string) => {
  const keys = Object.keys(FILTER_NAMES) as (keyof typeof FILTER_NAMES)[];
  const parts = keys.flatMap((key) => filters[key].map((value) => `${FILTER_NAMES[key]} ${getName(value)}`));

  const dates = filters.dates.map(({ relation }) => `${relation}: `.length + DATE_LENGTH);
  const pinned = filters.pinned === null ? [] : [`pinned: ${filters.pinned}`.length];

  const lengths = [...parts.map(({ length }) => length), ...dates, ...pinned];
  const spaces = Math.max(lengths.length - 1, 0);

  return lengths.reduce((total, length) => total + length, spaces) > MAX_QUERY_LENGTH;
};
