import { SORTED_LOCALES } from '@/shared/lib/sortedLocales';

const flags = import.meta.glob<string>('@/features/settings/pages/language-and-time/assets/flags/*.png', {
  eager: true,
  import: 'default',
});

const getFlag = (code: string) => Object.entries(flags).find(([path]) => path.endsWith(`/${code}.png`))?.[1];

export const LANGUAGES = SORTED_LOCALES.map(({ code, name }) => ({ code, name, flag: getFlag(code) }));
