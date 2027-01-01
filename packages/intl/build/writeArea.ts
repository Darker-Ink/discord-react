import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { format, resolveConfig } from 'prettier';
import { DEFAULT_LOCALE, getEnglishPath, getTranslationPath } from './paths.ts';
import type { Source } from './source.ts';

/** English by the names of the messages. */
export type Area = Record<string, string>;

const write = async (file: string, content: string) => {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, await format(content, { ...(await resolveConfig(file)), filepath: file }));
};

const writeEnglish = (area: string, messages: Area) => {
  return write(
    getEnglishPath(area),
    `
      import { defineMessages } from '@discord/intl';

      export const meta = { translationsPath: './${area}' };

      export default defineMessages(${JSON.stringify(messages)});
    `,
  );
};

/** Text that's the same as in English is left out, the client falls back to it. */
const getTranslations = (messages: Area, locale: string, source: Source) => {
  const translated = Object.entries(messages).flatMap(([name, english]) => {
    const text = source[name]?.strings[locale];

    return text === undefined || text === english ? [] : [[name, text]];
  });

  return Object.fromEntries(translated) as Area;
};

/** Writes an area in every language, sorted by name. */
export const writeArea = async (area: string, messages: Area, source: Source, locales: string[]) => {
  const sorted = Object.fromEntries(Object.entries(messages).sort(([a], [b]) => (a < b ? -1 : 1)));

  await writeEnglish(area, sorted);

  for (const locale of locales.filter((code) => code !== DEFAULT_LOCALE)) {
    await write(getTranslationPath(area, locale), JSON.stringify(getTranslations(sorted, locale, source)));
  }
};
