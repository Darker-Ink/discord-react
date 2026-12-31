const normalize = (text: string) => {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
};

const isWordStart = (text: string, index: number) => index === 0 || /[\s\-_.]/.test(text[index - 1]);

/** All letters in the right order, with others in between, like "gnrl" in "general". */
const isScattered = (text: string, query: string) => {
  let position = -1;

  return [...query].every((letter) => {
    position = text.indexOf(letter, position + 1);

    return position !== -1;
  });
};

const scoreText = (text: string, query: string) => {
  if (text === query) {
    return 10;
  }

  const index = text.indexOf(query);

  if (index === 0) {
    return 7;
  }

  if (index > 0) {
    return isWordStart(text, index) ? 6 : 4;
  }

  return isScattered(text, query) ? 1 : 0;
};

/** How well the best of these names matches the search, or 0 when none does. Spaces and dashes are the same. */
export const scoreMatch = (names: (string | null | undefined)[], query: string) => {
  const search = normalize(query);
  const variants = [search, search.replace(/\s/g, '-')];

  const scores = names.flatMap((name) => variants.map((variant) => scoreText(normalize(name ?? ''), variant)));

  return Math.max(0, ...scores);
};
