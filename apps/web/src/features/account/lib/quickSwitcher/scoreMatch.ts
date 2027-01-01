const SCORES = { exact: 10, start: 7, middle: 5, everyWord: 3, scattered: 1 };
const LEVELS = Object.values(SCORES);

/** In lowercase too. */
export const removeAccents = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/** All letters in the right order, with others in between, like "gnrl" in "general". */
export const isScattered = (text: string, query: string) => {
  let position = -1;

  return [...query].every((letter) => {
    position = text.indexOf(letter, position + 1);

    return position !== -1;
  });
};

const scoreText = (text: string, query: string, canScatter: boolean) => {
  if (text === query) {
    return SCORES.exact;
  }

  if (text.startsWith(query)) {
    return SCORES.start;
  }

  if (text.includes(query)) {
    return SCORES.middle;
  }

  if (query.split(/[, ]+/).every((word) => text.includes(word))) {
    return SCORES.everyWord;
  }

  return canScatter && isScattered(text, query) ? SCORES.scattered : 0;
};

/** How well a name matches what's typed, or 0 when it doesn't. Typing other accents than the name has costs a step. */
export const scoreMatch = (name: string | null | undefined, query: string, canScatter = true) => {
  const text = (name ?? '').toLowerCase();
  const plainText = removeAccents(text);
  const search = query.toLowerCase();

  const score = Math.max(scoreText(text, search, canScatter), scoreText(plainText, search, canScatter));

  if (score > 0 || plainText === text) {
    return score;
  }

  const level = LEVELS.indexOf(scoreText(plainText, removeAccents(search), canScatter));

  return level === -1 ? 0 : LEVELS[Math.min(level + 1, LEVELS.length - 1)];
};
