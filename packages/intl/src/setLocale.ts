import { loadDateLocale } from 'discord-mana';
import { intl } from './intl';
import { DEFAULT_LOCALE, resolveLocale } from './locales';
import { loader } from './messages';

let requested = '';

/** Changes the language of everything, once its text and dates are loaded. */
export const setLocale = async (tag: string) => {
  const locale = resolveLocale(tag);

  requested = locale;

  const [switchDates] = await Promise.all([
    loadDateLocale(locale),
    loader.waitForLocaleLoaded(locale),
    loader.waitForLocaleLoaded(DEFAULT_LOCALE),
  ]);

  // Another one may have been picked in the meantime.
  if (requested === locale) {
    document.documentElement.lang = locale;
    switchDates();
    intl.setLocale(locale);
  }
};
