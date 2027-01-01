import { DEFAULT_LOCALE } from '../paths.ts';
import { getShortName, isNameless, type Source } from '../source.ts';

const LIMIT = 40;

/** Searches the English text, the names, and the short names that canary has in its code. */
export const find = (source: Source, queries: string[]) => {
  for (const query of queries) {
    const text = query.toLowerCase();

    const found = Object.entries(source).filter(([name, message]) => {
      const english = message.strings[DEFAULT_LOCALE]?.toLowerCase() ?? '';

      return getShortName(message) === query || name === query || english.includes(text);
    });

    // The closest text first.
    found.sort(([, a], [, b]) => (a.strings[DEFAULT_LOCALE]?.length ?? 0) - (b.strings[DEFAULT_LOCALE]?.length ?? 0));

    console.log(`\n${query}: ${found.length} found`);

    for (const [name, message] of found.slice(0, LIMIT)) {
      console.log(
        `  ${getShortName(message)}  ${isNameless(name) ? '(no name)' : name}  ${JSON.stringify(message.strings[DEFAULT_LOCALE])}`,
      );
    }
  }
};
