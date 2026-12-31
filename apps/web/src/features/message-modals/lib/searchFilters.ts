export type MediaKind = 'link' | 'embed' | 'poll' | 'file' | 'video' | 'image' | 'sound' | 'sticker' | 'forward';
export type AuthorType = 'user' | 'bot' | 'webhook';
export type DateRelation = 'before' | 'after' | 'during';

export interface DateFilter {
  id: string;
  relation: DateRelation;

  /** Null until they pick one. */
  date: Date | null;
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

export const createDateFilter = (): DateFilter => ({ id: crypto.randomUUID(), relation: 'before', date: null });

/** Dates without a day do nothing, so they're left out. */
export const cleanFilters = (filters: SearchFilters): SearchFilters => ({
  ...filters,
  dates: filters.dates.filter(({ date }) => date !== null),
});

export const countFilters = (filters: SearchFilters) => {
  const { pinned, ...lists } = cleanFilters(filters);
  const count = Object.values(lists).reduce((total, list) => total + list.length, 0);

  return pinned === null ? count : count + 1;
};

const serialize = (filters: SearchFilters) => {
  const { dates, ...others } = cleanFilters(filters);

  return JSON.stringify({ ...others, dates: dates.map(({ relation, date }) => [relation, date?.toDateString()]) });
};

export const areFiltersEqual = (a: SearchFilters, b: SearchFilters) => serialize(a) === serialize(b);
