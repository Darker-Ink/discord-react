import { app, safeStorage } from 'electron';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const getPath = () => join(app.getPath('userData'), 'token');

export const writeTokenFile = async (token: string) => {
  await writeFile(getPath(), await safeStorage.encryptStringAsync(token), { mode: 0o600 });
};

export const removeTokenFile = () => rm(getPath(), { force: true });

/** Null when there's no token, or when the system's key isn't the one it was encrypted with. */
export const readTokenFile = async (): Promise<string | null> => {
  try {
    const { result, shouldReEncrypt } = await safeStorage.decryptStringAsync(await readFile(getPath()));

    if (shouldReEncrypt) {
      await writeTokenFile(result);
    }

    return result;
  } catch {
    return null;
  }
};
