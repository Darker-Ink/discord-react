import type { SearchPart, SearchPlace } from '@discord/core';
import type { AuthorType, DateFilter, MediaKind, SearchFilters } from '@/features/message-modals/lib/searchFilters';
import { NO_FILTERS } from '@/features/message-modals/lib/searchFilters';
import { client } from '@/shared/lib/client';
import { getUserTag } from '@/shared/lib/names';
import { readSearch } from './readSearch';
import { getSearchName, quoteName } from './searchableChannels';
import { getFilterName, getSearchWords } from './searchWords';

/** The filters in a text, and the rest of it that the window has no field for. */
export interface SplitSearch {
  filters: SearchFilters;
  rest: string;
}

const createDate = (relation: DateFilter['relation'], time: number, days = 0): DateFilter => {
  const date = new Date(time);

  date.setDate(date.getDate() + days);

  return { id: crypto.randomUUID(), relation, date };
};

/** What one filter with its answer adds. Nothing when the window can't show it. */
const readFilter = (name: SearchPart, answer: SearchPart, place: SearchPlace): Partial<SearchFilters> | undefined => {
  const { filters } = readSearch(`${name.text}${answer.text}`, place);

  switch (name.word) {
    case 'from':
      return { from: filters.authorIds };

    case 'mentions':
      return { mentions: filters.mentionIds };

    case 'in':
      return { in: filters.channelIds };

    case 'has':
      return filters.has?.[0]?.startsWith('-')
        ? undefined
        : { has: filters.has?.map((kind) => (kind === 'snapshot' ? 'forward' : kind) as MediaKind) };

    case 'authorType':
      return filters.authorTypes?.[0]?.startsWith('-')
        ? undefined
        : { authorTypes: filters.authorTypes as AuthorType[] };

    case 'pinned':
      return { pinned: filters.isPinned };

    case 'before':
      return { dates: [createDate('before', filters.until ?? 0)] };

    case 'during':
      return { dates: [createDate('during', filters.from ?? 0)] };

    // It starts at the end of the day.
    case 'after':
      return { dates: [createDate('after', filters.from ?? 0, -1)] };

    default:
      return undefined;
  }
};

const addFilter = (filters: SearchFilters, { pinned, ...lists }: Partial<SearchFilters>): SearchFilters => {
  const merged = Object.entries(lists).map(([key, values]) => {
    const known = filters[key as keyof typeof lists] as unknown[];

    return [key, [...known, ...values.filter((value) => !known.includes(value))]];
  });

  return { ...filters, ...Object.fromEntries(merged), pinned: pinned ?? filters.pinned };
};

export const splitSearch = (text: string, place: SearchPlace): SplitSearch => {
  const { parts } = readSearch(text, place);
  const rest: string[] = [];
  let filters = NO_FILTERS;

  parts.forEach((part, index) => {
    const name = parts[index - 1];
    const added = part.kind === 'value' && name ? readFilter(name, part, place) : undefined;

    if (added) {
      filters = addFilter(filters, added);
    } else if (part.kind === 'text') {
      rest.push(part.text.trim());
    } else if (part.kind === 'value') {
      rest.push(`${name?.text}${part.text}`.trim());
    }
  });

  return { filters, rest: rest.filter(Boolean).join(' ') };
};

const getTag = (userId: string) => {
  const user = client.stores.users.getState().users[userId];

  return user && getUserTag(user);
};

const getChannelAnswer = (channelId: string) => {
  const channel = client.stores.channels.getState().channels[channelId];

  return channel && quoteName(getSearchName(channel));
};

const formatDay = (date: Date) => {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => `${part}`.padStart(2, '0')).join('-');
};

/** Puts both together again. */
export const joinSearch = ({ filters, rest }: SplitSearch) => {
  const words = getSearchWords();

  const write = (word: Parameters<typeof getFilterName>[0], answers: (string | undefined)[]) => {
    return answers.filter((answer) => answer !== undefined).map((answer) => `${getFilterName(word)} ${answer}`);
  };

  return [
    ...write('from', filters.from.map(getTag)),
    ...write('mentions', filters.mentions.map(getTag)),
    ...write('in', filters.in.map(getChannelAnswer)),
    ...write(
      'has',
      filters.has.map((kind) => words.has[kind === 'forward' ? 'snapshot' : kind]),
    ),
    ...filters.dates.flatMap(({ relation, date }) => write(relation, [formatDay(date)])),
    ...write(
      'authorType',
      filters.authorTypes.map((type) => words.authorTypes[type]),
    ),
    ...write('pinned', filters.pinned === null ? [] : [`${filters.pinned}`]),
    rest,
  ]
    .filter(Boolean)
    .join(' ');
};
