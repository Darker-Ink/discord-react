import { LOCALES } from '@discord/i18n';

const compareNames = (a: string, b: string) => {
  const [first, second] = [a.toLowerCase(), b.toLowerCase()];

  return first < second ? -1 : Number(first > second);
};

/** Discord's languages, in the order of the names they have in themselves. */
export const SORTED_LOCALES = Object.entries(LOCALES)
  .map(([code, name]) => ({ code, name }))
  .toSorted((a, b) => compareNames(a.name, b.name));
