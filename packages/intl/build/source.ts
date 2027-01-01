import { readFileSync } from 'node:fs';

/** A message in the file with all of Discord's text. */
interface SourceMessage {
  /** Its short name in hex, backwards. */
  hash: string;

  /** By language. */
  strings: Record<string, string>;
}

export type Source = Record<string, SourceMessage>;

export const readSource = (file: string): Source => JSON.parse(readFileSync(file, 'utf8'));

/** The name canary has in its code, like `dyU5c5`. */
export const getShortName = ({ hash }: SourceMessage) => {
  return Buffer.from(hash, 'hex').reverse().toString('base64').slice(0, 6);
};
