import { intl } from './intl';
import { DEFAULT_LOCALE, resolveLocale } from './locales';
import { loader } from './messages';

let requested = '';

/** Changes the language of everything, once its text is loaded. */
export const setLocale = async (tag: string) => {
  const locale = resolveLocale(tag);

  requested = locale;

  await Promise.all([loader.waitForLocaleLoaded(locale), loader.waitForLocaleLoaded(DEFAULT_LOCALE)]);

  // Another one may have been picked in the meantime.
  if (requested === locale) {
    document.documentElement.lang = locale;
    intl.setLocale(locale);
  }
};
