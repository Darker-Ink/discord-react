import { type Channel, type SearchPlace, type SearchWord, type User } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { client } from '@/shared/lib/client';
import { isFuzzyMatch } from '@/shared/lib/isFuzzyMatch';
import { getUserTag } from '@/shared/lib/names';
import { findChannels } from './findChannels';
import { findPeople } from './findPeople';
import type { SearchMode } from './getSearchMode';
import { OWN_NAME, readSearch } from './readSearch';
import { canFindChannels, canFindPeople } from './searchPlace';
import { getSearchName, quoteName } from './searchableChannels';
import { getSearchWords } from './searchWords';

export interface Suggestion {
  /** What goes into the field. */
  answer: string;

  /** What `has` and `authorType` call it. */
  kind?: string;

  user?: User;
  channel?: Channel;
}

export interface SuggestionGroup {
  word: SearchWord;
  title: PlainMessage;
  suggestions: Suggestion[];
}

const MAX_ANSWERS = 10;
const MAX_IN_TEXT = 3;

const TITLES: Partial<Record<SearchWord, PlainMessage>> = {
  from: t.SEARCH_GROUP_HEADER_FROM,
  mentions: t.SEARCH_GROUP_HEADER_MENTIONS,
  in: t.SEARCH_GROUP_HEADER_CHANNELS,
  has: t.SEARCH_GROUP_HEADER_HAS,
  pinned: t.SEARCH_GROUP_HEADER_PINNED,
  authorType: t.SEARCH_GROUP_HEADER_AUTHOR_TYPE,
};

interface SuggestionOptions {
  place: SearchPlace;

  /** The one that's open. */
  channelId: string;

  /** Everything that's written. */
  text: string;
}

/** Whether it can become "me". */
const isOwnName = (query: string) => {
  const name = query.toLowerCase().replace(/^@/, '');

  return query !== '' && (intl.string(t.SEARCH_ANSWER_ME).startsWith(name) || OWN_NAME.slice(1).startsWith(name));
};

const suggestPeople = (query: string, { place, channelId, text }: SuggestionOptions, limit: number): Suggestion[] => {
  const { user: self } = client.stores.currentUser.getState();
  const pickedChannelIds = place.type === 'directMessages' ? readSearch(text, place).filters.channelIds : undefined;
  const people = findPeople(query, { place, channelId, pickedChannelIds, limit });
  const suggestions = people.map((user) => ({ answer: getUserTag(user), user }));

  return self && isOwnName(query)
    ? [{ answer: OWN_NAME, user: self }, ...suggestions.filter(({ user }) => user.id !== self.id)]
    : suggestions;
};

const suggestKinds = (query: string, kinds: Record<string, string>): Suggestion[] => {
  return Object.entries(kinds)
    .filter(([, name]) => isFuzzyMatch(query, name))
    .map(([kind, name]) => ({ kind, answer: name }));
};

const suggestAnswers = (
  word: SearchWord,
  query: string,
  options: SuggestionOptions,
  limit = MAX_ANSWERS,
): Suggestion[] => {
  if (word === 'from' || word === 'mentions') {
    return suggestPeople(query, options, limit);
  }

  switch (word) {
    case 'in':
      return findChannels(query, options.place, options.channelId, limit).map((channel) => ({
        answer: quoteName(getSearchName(channel)),
        channel,
      }));

    case 'has':
      return suggestKinds(query, getSearchWords().has);

    case 'authorType':
      return suggestKinds(query, getSearchWords().authorTypes);

    // Discord has these in English in every language.
    case 'pinned':
      return [{ answer: 'true' }, { answer: 'false' }];

    default:
      return [];
  }
};

const toGroup = (word: SearchWord, suggestions: Suggestion[]): SuggestionGroup[] => {
  const title = TITLES[word];

  return title && suggestions.length > 0 ? [{ word, title, suggestions }] : [];
};

/** The filters that a text without one is looked up for. */
const getTextWords = (place: SearchPlace) => {
  const words: SearchWord[] = canFindPeople() ? ['from', 'in', 'mentions'] : ['in'];

  return words.filter((word) => word !== 'in' || canFindChannels(place));
};

export const getSuggestions = (mode: SearchMode, options: SuggestionOptions): SuggestionGroup[] => {
  if (mode.type === 'answer') {
    return toGroup(mode.word, suggestAnswers(mode.word, mode.query, options));
  }

  if (mode.type === 'empty' || !mode.query) {
    return [];
  }

  return getTextWords(options.place).flatMap((word) => {
    return toGroup(word, suggestAnswers(word, mode.query, options, MAX_IN_TEXT));
  });
};
