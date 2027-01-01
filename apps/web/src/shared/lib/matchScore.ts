export const MATCH_SCORES = { same: 10, start: 7 } as const;

/** Whether all letters of the query are in the text in the same order, with others between them. */
const isFuzzyMatch = (text: string, query: string) => {
  let index = 0;

  for (const letter of text) {
    if (letter === query[index]) {
      index += 1;
    }
  }

  return index >= query.length;
};

/** How well a name fits what was typed. 0 when it doesn't. */
export const getMatchScore = (name: string, query: string) => {
  const text = name.toLowerCase();
  const search = query.toLowerCase();

  if (text === search) {
    return MATCH_SCORES.same;
  }

  if (text.startsWith(search)) {
    return MATCH_SCORES.start;
  }

  if (text.includes(search)) {
    return 5;
  }

  if (search.split(/(?:,| )+/).every((word) => text.includes(word))) {
    return 3;
  }

  return isFuzzyMatch(text, search) ? 1 : 0;
};

/** Whether the name starts with what was typed. */
export const isGoodMatch = (score: number) => score >= MATCH_SCORES.start;
