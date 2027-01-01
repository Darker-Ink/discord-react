import { readdirSync } from 'node:fs';
import path from 'node:path';

const PACKAGE = path.join(import.meta.dirname, '..');

export const REPO = path.join(PACKAGE, '../..');

export const MESSAGES = path.join(PACKAGE, 'src/messages');
export const GENERATED = path.join(PACKAGE, 'src/generated');

export const DEFAULT_LOCALE = 'en-US';

const ENGLISH = '.messages.ts';
const TRANSLATED = '.messages.json';

export const getEnglishPath = (area: string) => path.join(MESSAGES, `${area}${ENGLISH}`);
export const getTranslationPath = (area: string, locale: string) => path.join(MESSAGES, area, `${locale}${TRANSLATED}`);

export const isMessageFile = (file: string) => {
  return file.startsWith(MESSAGES) && (file.endsWith(ENGLISH) || file.endsWith(TRANSLATED));
};

const readNames = (folder: string, suffix: string) => {
  return readdirSync(folder)
    .filter((file) => file.endsWith(suffix))
    .map((file) => file.slice(0, -suffix.length))
    .sort();
};

/** An area is one English file and the folder with its translations. */
export const findAreas = () => readNames(MESSAGES, ENGLISH);

export const findLocales = (area: string) => {
  try {
    return readNames(path.join(MESSAGES, area), TRANSLATED);
  } catch {
    // It's only in English.
    return [];
  }
};
