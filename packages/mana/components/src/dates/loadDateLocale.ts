import moment from 'moment';
import { configureDates } from './formatDate';

// Moment's names, by Discord's. English is always there. `dist` is the moment that the rest of the app gets too.
const LOCALES: Record<string, { name: string; load: () => Promise<unknown> }> = {
  bg: { name: 'bg', load: () => import('moment/dist/locale/bg') },
  cs: { name: 'cs', load: () => import('moment/dist/locale/cs') },
  da: { name: 'da', load: () => import('moment/dist/locale/da') },
  de: { name: 'de', load: () => import('moment/dist/locale/de') },
  el: { name: 'el', load: () => import('moment/dist/locale/el') },
  'en-GB': { name: 'en-gb', load: () => import('moment/dist/locale/en-gb') },
  'es-419': { name: 'es', load: () => import('moment/dist/locale/es') },
  'es-ES': { name: 'es', load: () => import('moment/dist/locale/es') },
  fi: { name: 'fi', load: () => import('moment/dist/locale/fi') },
  fr: { name: 'fr', load: () => import('moment/dist/locale/fr') },
  hi: { name: 'hi', load: () => import('moment/dist/locale/hi') },
  hr: { name: 'hr', load: () => import('moment/dist/locale/hr') },
  hu: { name: 'hu', load: () => import('moment/dist/locale/hu') },
  it: { name: 'it', load: () => import('moment/dist/locale/it') },
  ja: { name: 'ja', load: () => import('moment/dist/locale/ja') },
  ko: { name: 'ko', load: () => import('moment/dist/locale/ko') },
  lt: { name: 'lt', load: () => import('moment/dist/locale/lt') },
  nl: { name: 'nl', load: () => import('moment/dist/locale/nl') },
  no: { name: 'nb', load: () => import('moment/dist/locale/nb') },
  pl: { name: 'pl', load: () => import('moment/dist/locale/pl') },
  'pt-BR': { name: 'pt-br', load: () => import('moment/dist/locale/pt-br') },
  ro: { name: 'ro', load: () => import('moment/dist/locale/ro') },
  ru: { name: 'ru', load: () => import('moment/dist/locale/ru') },
  'sv-SE': { name: 'sv', load: () => import('moment/dist/locale/sv') },
  th: { name: 'th', load: () => import('moment/dist/locale/th') },
  tr: { name: 'tr', load: () => import('moment/dist/locale/tr') },
  uk: { name: 'uk', load: () => import('moment/dist/locale/uk') },
  vi: { name: 'vi', load: () => import('moment/dist/locale/vi') },
  'zh-CN': { name: 'zh-cn', load: () => import('moment/dist/locale/zh-cn') },
  'zh-TW': { name: 'zh-tw', load: () => import('moment/dist/locale/zh-tw') },
};

/** Loads what dates need in a language. The result switches all dates to it. */
export const loadDateLocale = async (locale: string) => {
  const entry = LOCALES[locale];
  const previous = moment.locale();

  await entry?.load();

  // Moment switches to every language it loads.
  moment.locale(previous);

  return () => {
    moment.locale(entry?.name ?? 'en');
    configureDates({ locale });
  };
};
