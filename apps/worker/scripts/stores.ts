import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { deleteObject, getObject, putObject } from './r2.ts';

export interface Store {
  get: (key: string) => Promise<string | null>;
  put: (key: string, content: Uint8Array | string) => Promise<void>;
  delete: (key: string) => Promise<void>;
}

export const r2Store: Store = {
  get: async (key) => (await getObject(key))?.text() ?? null,
  put: putObject,
  delete: deleteObject,
};

/** The same files, for trying something out. */
export const createFolderStore = (folder: string): Store => ({
  get: (key) => readFile(path.join(folder, key), 'utf8').catch(() => null),

  put: async (key, content) => {
    const file = path.join(folder, key);

    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, content);
  },

  delete: (key) => rm(path.join(folder, key), { force: true }),
});
