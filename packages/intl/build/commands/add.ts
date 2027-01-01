import { existsSync } from 'node:fs';
import { hashMessageKey } from '@discord/intl-loader-core';
import { getEnglishText, getMessageNames, readMessages } from '../database.ts';
import { DEFAULT_LOCALE, findAreas, getEnglishPath } from '../paths.ts';
import { findByShortName, getShortName, isNameless, nameMessage, type Source } from '../source.ts';
import { writeArea } from '../writeArea.ts';
import { writeTypes } from '../writeTypes.ts';

/** `LOGIN`, `dKhVQE`, or `OUR_NAME=dKhVQE` for a message whose real name isn't known. */
const findName = (source: Source, wanted: string) => {
  const [nameOrShortName = '', ownName] = wanted.split(/(?<=^[A-Z\d_]+)=/).reverse();

  const name =
    nameOrShortName in source
      ? nameOrShortName
      : // A real name can be recognized, because Discord's short name is made from it.
        (findByShortName(source, nameOrShortName) ?? findByShortName(source, hashMessageKey(nameOrShortName)));

  if (!name) {
    throw new Error("isn't one of Discord's messages");
  }

  if (!isNameless(name)) {
    return name;
  }

  const newName = ownName ?? (hashMessageKey(nameOrShortName) === getShortName(source[name]!) ? nameOrShortName : null);

  if (!newName) {
    throw new Error(
      `has no name. Make one up from ${JSON.stringify(source[name]!.strings[DEFAULT_LOCALE])} and where it's used, in Discord's style, and add it as PINS_POPOUT_EMPTY_TIP=${getShortName(source[name]!)}`,
    );
  }

  nameMessage(source, name, newName);

  return newName;
};

/** Adds messages to an area in every language. */
export const add = async (source: Source, locales: string[], [area, ...wanted]: string[]) => {
  if (!area || !/^[a-z][a-z-]*$/.test(area) || wanted.length === 0) {
    throw new Error('It needs an area and at least one message, like `add all.json auth LOGIN dKhVQE`.');
  }

  readMessages();

  const messages = existsSync(getEnglishPath(area)) ? getEnglishText(area) : {};
  const problems: string[] = [];

  for (const wantedName of wanted) {
    let name: string;

    try {
      name = findName(source, wantedName);
    } catch (error) {
      problems.push(`${wantedName}: ${(error as Error).message}`);

      continue;
    }

    const english = source[name]!.strings[DEFAULT_LOCALE];

    if (english === undefined) {
      problems.push(`${wantedName}: has no English text`);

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
