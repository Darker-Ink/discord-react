import { readFileSync } from 'node:fs';
import {
  database,
  generateTypeDefinitions,
  precompileFileForLocale,
  processDefinitionsFile,
  processTranslationsFile,
  type IntlDatabaseInsertStrategy,
} from '@discord/intl-loader-core';
import { DEFAULT_LOCALE, findAreas, findLocales, getEnglishPath, getTranslationPath } from './paths.ts';
import { isNameless } from './source.ts';

type Compiled = Record<string, unknown>;

/**
 * Forgets messages that aren't in a file anymore. The same message in two areas is fine, that happens when two people add
 * it at the same time.
 */
const REPLACE: IntlDatabaseInsertStrategy = 3;

/** The library only takes definitions from files that end in `.js`. */
const toDefinitionsId = (area: string) => getEnglishPath(area).replace(/\.ts$/, '.js');

const assertSucceeded = (file: string, result: ReturnType<typeof processTranslationsFile>) => {
  if (!result.succeeded) {
    const problems = result.errors.map(({ key, line, message }) => `${file}:${line ?? 1} ${key ?? ''} ${message}`);

    throw new Error(problems.join('\n'));
  }
};

const readArea = (area: string) => {
  const english = getEnglishPath(area);

  assertSucceeded(
    english,
    processDefinitionsFile(toDefinitionsId(area), readFileSync(english, 'utf8'), { strategy: REPLACE }),
  );

  for (const locale of findLocales(area)) {
    const file = getTranslationPath(area, locale);

    assertSucceeded(file, processTranslationsFile(file, undefined, { strategy: REPLACE, locale }));
  }
};

/** Names like `UNKNOWN_f0da908642395eae` say nothing to whoever reads the code. */
const assertNamed = (area: string) => {
  const nameless = getMessageNames(area).find(isNameless);

  if (nameless) {
    throw new Error(`${area}: ${nameless} needs a real name. \`pnpm messages add\` explains how.`);
  }
};

/** Call it again after any message file changed. */
export const readMessages = () => {
  const areas = findAreas();

  areas.forEach(readArea);
  areas.forEach(assertNamed);
};

export const getMessageNames = (area: string) => Object.values(database.getSourceFileKeyMap(toDefinitionsId(area)));

export const getAllMessageNames = () => new Set(findAreas().flatMap(getMessageNames));

export const getEnglishText = (area: string) => {
  const values = database.getSourceFileMessageValues(toDefinitionsId(area));

  return Object.fromEntries(Object.entries(values).map(([name, value]) => [name, value?.raw ?? '']));
};

export const getLocales = () => [DEFAULT_LOCALE, ...new Set(findAreas().flatMap(findLocales))];

const compileFile = (file: string, locale: string): Compiled => {
  return JSON.parse(String(precompileFileForLocale(file, locale)));
};

/** What the client loads for a language, by the short names. */
export const compileLocale = (locale: string): Compiled => {
  const files =
    locale === DEFAULT_LOCALE
      ? findAreas().map(toDefinitionsId)
      : findAreas()
          .filter((area) => findLocales(area).includes(locale))
          .map((area) => getTranslationPath(area, locale));

  return Object.assign({}, ...files.map((file) => compileFile(file, locale)));
};

export const writeAreaTypes = (area: string, file: string) => generateTypeDefinitions(toDefinitionsId(area), file);
