import { safeStorage } from 'electron';

/** What Chromium puts in front when it used the key that's in its source code. */
const PUBLIC_KEY_PREFIX = 'v10';

const usesPublicKey = async () => {
  const encrypted = await safeStorage.encryptStringAsync('test');

  return encrypted.toString('latin1', 0, PUBLIC_KEY_PREFIX.length) === PUBLIC_KEY_PREFIX;
};

/**
 * Whether other programs can't read what's encrypted. On Linux, Electron also says that it can encrypt when there's no
 * keyring, even when `getSelectedStorageBackend` has the name of one, so the result is checked.
 */
export const canEncrypt = async () => {
  if (!(await safeStorage.isAsyncEncryptionAvailable())) {
    return false;
  }

  return process.platform !== 'linux' || !(await usesPublicKey());
};
