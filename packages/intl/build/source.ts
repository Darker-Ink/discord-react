import { readFileSync } from 'node:fs';
import { DEFAULT_LOCALE } from './paths.ts';

/** A message in the file with all of Discord's text. */
interface SourceMessage {
  /** Its short name in hex, backwards. */
  hash: string;

  /** By language. */
  strings: Record<string, string>;
}

export type Source = Record<string, SourceMessage>;

/** English that's wrong in the file. This is what the client has. */
const CORRECTIONS: Record<string, string> = {
  POLL_SELECT_ONE_ANSWER: 'Select one answer',
};

export const readSource = (file: string) => {
  const source: Source = JSON.parse(readFileSync(file, 'utf8'));

  for (const [name, english] of Object.entries(CORRECTIONS)) {
    source[name]!.strings[DEFAULT_LOCALE] = english;
  }

  return source;
};

/** The name canary has in its code, like `dyU5c5`. */
export const getShortName = ({ hash }: SourceMessage) => {
  return Buffer.from(hash, 'hex').reverse().toString('base64').slice(0, 6);
};
