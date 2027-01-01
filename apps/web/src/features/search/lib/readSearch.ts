import { parseSearch, type SearchPart, type SearchPlace, type SearchWords } from '@discord/core';
import { intl } from '@discord/i18n';
import { client } from '@/shared/lib/client';
import { getUserTag } from '@/shared/lib/names';
import { getSearchableChannels, getSearchName } from './searchableChannels';
import { getSearchWords } from './searchWords';

const ID = /^\d{17,20}$/;

/** What the user can always write for themselves. */
export const OWN_NAME = '@me';

const findUser = (name: string) => {
  if (ID.test(name)) {
    return name;
  }

  if (name === OWN_NAME) {
    return client.stores.currentUser.getState().user?.id;
  }

  const { users } = client.stores.users.getState();

  return Object.values(users).find((user) => getUserTag(user) === name.toLowerCase())?.id;
};

const findChannels = (place: SearchPlace, name: string) => {
  if (ID.test(name)) {
    return [name];
  }

  return getSearchableChannels(place)
    .filter((channel) => getSearchName(channel) === name)
    .map(({ id }) => id);
};

/** The parts and filters of what was written, like `from: someone`. */
export const readSearch = (text: string, place: SearchPlace, words: SearchWords = getSearchWords(place)) => {
  return parseSearch(text, {
    findUser,
    findChannels: (name) => findChannels(place, name),
    words,
    locale: intl.currentLocale,
  });
};

const joinParts = (parts: SearchPart[]) => parts.map(({ text }) => text).join('');

/** Filters that have no answer say nothing. */
export const isUnfinished = (parts: SearchPart[], index: number) => {
  return parts[index]?.kind === 'name' && parts[index + 1]?.kind !== 'value';
};

export const removeUnfinished = (text: string, place: SearchPlace) => {
  return joinParts(readSearch(text, place).parts.filter((_, index, parts) => !isUnfinished(parts, index)));
};

/** For one DM, where the channel is known. */
export const removeChannels = (text: string) => {
  const { parts } = readSearch(text, { type: 'directMessages' });

  return joinParts(parts.filter(({ word }) => word !== 'in')).trim();
};

/** How many filters there are in it. */
export const countFilters = (text: string, place: SearchPlace) => {
  return readSearch(text, place).parts.filter(({ kind, word }) => kind === 'value' && !isOnlyWritten(word)).length;
};

/** Discord's filters have no fields for these, so they don't count. */
const isOnlyWritten = (word: SearchPart['word']) => {
  return word === 'linkFrom' || word === 'fileType' || word === 'fileName';
};
