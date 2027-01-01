import type { TokenStore } from '@discord-react/core';
import { canEncrypt } from './encryption';
import { readTokenFile, removeTokenFile, writeTokenFile } from './tokenFile';

export const createTokenStore = (): TokenStore => {
  // Without a keyring, the token is only kept until the app closes.
  const isPersistent = canEncrypt().catch(() => false);

  // Survives reloads of the window, also when it can't be saved.
  let current: string | null = null;

  let queue: Promise<unknown> = Promise.resolve();

  /** Without it, a save that's still running could bring the token back after a logout. */
  const inOrder = <Result>(task: () => Promise<Result>): Promise<Result> => {
    const result = queue.then(task);

    queue = result.catch(() => undefined);

    return result;
  };

  return {
    load: () => {
      return inOrder(async () => {
        if (current === null && (await isPersistent)) {
          current = await readTokenFile();
        }

        return current;
      });
    },

    save: (token) => {
      return inOrder(async () => {
        current = token;

        if (await isPersistent) {
          await writeTokenFile(token);
        }
      });
    },

    clear: () => {
      return inOrder(async () => {
        current = null;

        await removeTokenFile();
      });
    },
  };
};
