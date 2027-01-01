import { app } from 'electron';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** What a released app knows about itself. `scripts/writeBuild.mjs` makes it. */
export interface Build {
  /** Of the app without its web part, like `0.1.40`. */
  version: string;

  channel: string;

  /** Where updates are, without a slash at the end. */
  address: string;

  /** Base64, only to try updates out with other keys. */
  publicKey?: string;
}

const read = (): Build | null => {
  try {
    return JSON.parse(readFileSync(join(process.resourcesPath, 'build.json'), 'utf8')) as Build;
  } catch {
    return null;
  }
};

/** Null while developing, and in an app that someone packaged themselves. They don't update. */
export const BUILD = app.isPackaged ? read() : null;
