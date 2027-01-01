import { readFileSync, writeFileSync } from 'node:fs';
import { hashMessageKey } from '@discord/intl-loader-core';
import path from 'node:path';

interface SourceMessage {
  /** Its short name in hex, backwards. Messages that only canary's build has come with the short name instead. */
  hash?: string;

  shortName?: string;

  /** By language. */
  strings: Record<string, string>;
}

/** All of Discord's text, by the names of the messages. */
export type Source = Record<string, SourceMessage>;

/** What we called messages whose real name isn't known, with the short names that Discord has for them. */
type OwnNames = Record<string, string>;

const OWN_NAMES = path.join(import.meta.dirname, 'ownNames.json');

const readOwnNames = (): OwnNames => JSON.parse(readFileSync(OWN_NAMES, 'utf8'));

/** The name canary has in its code, like `dyU5c5`. */
export const getShortName = ({ hash, shortName }: SourceMessage) => {
  return (
    shortName ??
    Buffer.from(hash ?? '', 'hex')
      .reverse()
      .toString('base64')
      .slice(0, 6)
  );
};

/** Names in the file that aren't real ones, like `UNKNOWN_f0da908642395eae` and `?dyU5c5`. */
export const isNameless = (name: string) => /^(?:UNKNOWN_[\da-f]{16}|\?.{6})$/.test(name);

export const findByShortName = (source: Source, shortName: string) => {
  return Object.keys(source).find((name) => getShortName(source[name]!) === shortName);
};

export const readSource = (file: string) => {
  const source: Source = JSON.parse(readFileSync(file, 'utf8'));
  const named = new Map(Object.entries(source).map(([name, message]) => [getShortName(message), { name, message }]));

  for (const [ownName, shortName] of Object.entries(readOwnNames())) {
    const original = named.get(shortName);

    // The same message can have several names: made up by different features, or the real one that came later.
    if (original) {
      source[ownName] = original.message;

      if (isNameless(original.name)) {
        delete source[original.name];
      }
    }
  }

  return source;
};

/** Real names of messages that came without one. They aren't kept anywhere, since the short name is made from them. */
export const restoreRealNames = (source: Source, usedNames: Iterable<string>) => {
  const nameless = new Map(
    Object.keys(source)
      .filter(isNameless)
      .map((name) => [getShortName(source[name]!), name]),
  );

  for (const usedName of usedNames) {
    const name = usedName in source ? undefined : nameless.get(hashMessageKey(usedName));

    if (name) {
      source[usedName] = source[name]!;
      delete source[name];
    }
  }
};

/** Gives a message a name for good, so that its text can be updated later. */
export const nameMessage = (source: Source, name: string, ownName: string) => {
  const isRealName = hashMessageKey(ownName) === getShortName(source[name]!);

  if (ownName in source || !/^[A-Z][A-Z\d]*(?:_[A-Z\d]+)+$/.test(ownName) || isNameless(ownName)) {
    throw new Error(`${ownName} is taken, or it isn't a name like PINS_POPOUT_EMPTY_TIP.`);
  }

  source[ownName] = source[name]!;
  delete source[name];

  // The library makes the short name from the real one by itself. Only names that we made up have to be kept.
  if (!isRealName) {
    const names = Object.entries({ ...readOwnNames(), [ownName]: getShortName(source[ownName]!) }).sort();

    writeFileSync(OWN_NAMES, `${JSON.stringify(Object.fromEntries(names), null, 2)}\n`);
  }
};
