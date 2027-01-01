import { readFileSync } from 'node:fs';
import { glob } from 'node:fs/promises';
import path from 'node:path';
import { getEnglishText, readMessages } from '../database.ts';
import { findAreas, REPO } from '../paths.ts';
import { findAccesses } from '../shortenNames.ts';
import type { Source } from '../source.ts';
import { writeArea } from '../writeArea.ts';
import { writeTypes } from '../writeTypes.ts';

const FILES = ['apps/*/src/**/*.{ts,tsx}', 'packages/{intl,settings,plugin-api}/src/**/*.{ts,tsx}'];

const findUsedNames = async (locales: string[]) => {
  // The names of the languages are only asked for by their codes, in getLanguageName.
  const used = new Set<string>(locales);

  for await (const file of glob(FILES, { cwd: REPO })) {
    const code = readFileSync(path.join(REPO, file), 'utf8');

    findAccesses(file, code).forEach(({ name }) => used.add(name));
  }

  return used;
};

/** Removes messages that no code uses, and ones that another area has too. */
export const prune = async (source: Source, locales: string[], only: string[]) => {
  const used = await findUsedNames(locales);

  readMessages();

  for (const area of findAreas()) {
    const messages = Object.entries(getEnglishText(area));
    const unused = messages.filter(([name]) => !used.delete(name)).map(([name]) => name);

    if (unused.length === 0 || (only.length > 0 && !only.includes(area))) {
      continue;
    }

    console.log(`${area}: ${unused.join(', ')}`);

    // Our own text is written by hand, so it's also removed by hand.
    if (area !== 'own') {
      await writeArea(area, Object.fromEntries(messages.filter(([name]) => !unused.includes(name))), source, locales);
    }
  }

  readMessages();
  writeTypes();
};
