import { existsSync } from 'node:fs';
import { getEnglishText, getMessageNames, readMessages } from '../database.ts';
import { DEFAULT_LOCALE, findAreas, getEnglishPath } from '../paths.ts';
import { getShortName, type Source } from '../source.ts';
import { writeArea } from '../writeArea.ts';
import { writeTypes } from '../writeTypes.ts';

const findName = (source: Source, nameOrShortName: string) => {
  if (nameOrShortName in source) {
    return nameOrShortName;
  }

  return Object.keys(source).find((name) => getShortName(source[name]!) === nameOrShortName);
};

/** Adds messages to an area, by their name or by the short name that canary has in its code. */
export const add = async (source: Source, locales: string[], [area, ...wanted]: string[]) => {
  if (!area || !/^[a-z][a-z-]*$/.test(area) || wanted.length === 0) {
    throw new Error('It needs an area and at least one message, like `add all.json auth LOGIN dKhVQE`.');
  }

  readMessages();

  const messages = existsSync(getEnglishPath(area)) ? getEnglishText(area) : {};
  const problems: string[] = [];

  for (const wantedName of wanted) {
    const name = findName(source, wantedName);
    const english = name && source[name]?.strings[DEFAULT_LOCALE];

    if (!name || english === undefined) {
      problems.push(`${wantedName}: ${name ? 'has no English text' : "isn't one of Discord's messages"}`);

      continue;
    }

    const owner = findAreas().find((other) => getMessageNames(other).includes(name));

    if (owner) {
      console.log(`t.${name} is already in ${owner}`);
    } else {
      messages[name] = english;
      console.log(`t.${name} = ${JSON.stringify(english)}`);
    }
  }

  await writeArea(area, messages, source, locales);
  readMessages();
  writeTypes();

  if (problems.length > 0) {
    throw new Error(`These weren't added:\n${problems.join('\n')}`);
  }
};
