/** Some languages have another name in the list of dictionaries. */
const OTHER_NAMES: Record<string, string> = { no: 'nb' };

const getLanguage = (locale: string) => {
  const language = locale.split('-')[0]!.toLowerCase();

  return OTHER_NAMES[language] ?? language;
};

/** The dictionaries for languages like `en-GB`. With another region if there's none for theirs. */
export const findDictionaries = (locales: string[], available: string[]) => {
  const dictionaries = locales.flatMap((locale) => {
    const exact = available.find((name) => name.toLowerCase() === locale.toLowerCase());

    return exact ?? available.find((name) => getLanguage(name) === getLanguage(locale)) ?? [];
  });

  return [...new Set(dictionaries)];
};
