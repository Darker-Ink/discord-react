/** Lowercase and without accents, so that people don't have to type them. */
export const toSearchable = (text: string) => {
  return text
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replaceAll(/\p{Diacritic}/gu, '');
};
