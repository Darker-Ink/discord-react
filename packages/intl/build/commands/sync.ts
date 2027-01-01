import { getEnglishText, readMessages } from '../database.ts';
import { DEFAULT_LOCALE, findAreas } from '../paths.ts';
import type { Source } from '../source.ts';
import { writeArea } from '../writeArea.ts';
import { writeTypes } from '../writeTypes.ts';

const OWN = 'own';

/**
 * Writes all areas again with the messages they have now. Use it with newer text from Discord, or after a merge conflict:
 * fix the English file, and this does the other languages.
 */
export const sync = async (source: Source, locales: string[]) => {
  readMessages();

  for (const area of findAreas()) {
    const messages = getEnglishText(area);
    const names = Object.keys(messages);

    // Text of our own is only in English and written by hand.
    if (area === OWN) {
      continue;
    }

    const updated = names.map((name) => [name, source[name]?.strings[DEFAULT_LOCALE] ?? messages[name]!]);

    await writeArea(area, Object.fromEntries(updated), source, locales);
  }

  readMessages();
  writeTypes();
};
