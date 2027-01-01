import type { GameSearchResult } from '@core/types';

const MAX_LENGTH = 100;

/** With this much text and no result, typing more won't find anything either. */
const HOPELESS_LENGTH = 7;

/** How Discord compares what people search for. Null when there's nothing to search. */
export const toGameQuery = (text: string) => {
  return text.trim().toLowerCase().replaceAll('_', ' ').slice(0, MAX_LENGTH) || null;
};

type FindResults = (query: string) => GameSearchResult[] | undefined;

/** Whether an earlier search already showed that there are no such games. */
export const isHopelessQuery = (query: string, findResults: FindResults) => {
  for (let length = query.length - 1; length > 0; length -= 1) {
    const results = findResults(query.slice(0, length));

    if (results) {
      return results.length === 0 && length >= HOPELESS_LENGTH;
    }
  }

  return false;
};
