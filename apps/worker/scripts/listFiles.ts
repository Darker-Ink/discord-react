import { readdir } from 'node:fs/promises';
import path from 'node:path';

/** Every file in a folder and the folders in it, as `assets/index.js`. */
export const listFiles = async (folder: string) => {
  const entries = await readdir(folder, { recursive: true, withFileTypes: true });

  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(folder, path.join(entry.parentPath, entry.name)).replaceAll(path.sep, '/'))
    .toSorted();
};
