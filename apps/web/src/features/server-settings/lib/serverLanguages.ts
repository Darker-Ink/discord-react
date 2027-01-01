import { intl, t } from '@discord/i18n';
import { SORTED_LOCALES } from '@/shared/lib/sortedLocales';

/** What a server can pick as its language. There's one English for both. */
export const getServerLanguages = () => {
  return SORTED_LOCALES.filter(({ code }) => code !== 'en-GB').map(({ code, name }) => ({
    id: code,
    value: code,
    label: code === 'en-US' ? intl.string(t.SERVER_LANGUAGE_ENGLISH) : name,
  }));
};
