import type { PluginFile, PluginFiles } from '@discord/core';

const DATABASE = 'discord-react:plugins';
const STORE = 'files';

const toPromise = <Result>(request: IDBRequest<Result>) =>
  new Promise<Result>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

const open = () => {
  const request = indexedDB.open(DATABASE);

  request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'name' });

  return toPromise(request);
};

const run = async <Result>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<Result>) => {
  const database = await open();

  try {
    return await toPromise(action(database.transaction(STORE, mode).objectStore(STORE)));
  } finally {
    database.close();
  }
};

/** Browsers have no folder for them. */
export const browserFiles: PluginFiles = {
  list: () => run<PluginFile[]>('readonly', (store) => store.getAll()),

  save: async (file) => {
    await run('readwrite', (store) => store.put(file));
  },

  remove: async (name) => {
    await run('readwrite', (store) => store.delete(name));
  },
};
