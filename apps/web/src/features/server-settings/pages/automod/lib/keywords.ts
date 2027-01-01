const SEPARATORS = /[\t\n,]/;
const SPACES = /\s{2,}/g;
const MARKS = /[*"']/g;

/** The words of what was typed. There are commas or lines between them. */
export const readKeywords = (text: string) =>
  text
    .split(SEPARATORS)
    .map((word) => word.replace(SPACES, ' ').trim())
    .filter(Boolean);

export const writeKeywords = (words: string[]) => words.join(', ');

/** Each word once, by the alphabet. */
export const tidyKeywords = (words: string[]) => {
  const toKey = (word: string) => word.replaceAll(MARKS, '');

  return [...new Set(words)].toSorted((a, b) => toKey(a).localeCompare(toKey(b)));
};
