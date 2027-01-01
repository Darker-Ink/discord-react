import { LOCALES } from '@discord/i18n';

const flags = import.meta.glob<string>('@/features/settings/pages/language-and-time/assets/flags/*.png', {
  eager: true,
  import: 'default',
});

const getFlag = (code: string) => Object.entries(flags).find(([path]) => path.endsWith(`/${code}.png`))?.[1];

const compareNames = (a: string, b: string) => {
  const [first, second] = [a.toLowerCase(), b.toLowerCase()];

  return first < second ? -1 : Number(first > second);
};

/** In the order of the names they have in themselves. */
export const LANGUAGES = Object.entries(LOCALES)
  .map(([code, name]) => ({ code, name, flag: getFlag(code) }))
  .toSorted((a, b) => compareNames(a.name, b.name));
