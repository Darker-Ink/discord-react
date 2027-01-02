import { toBase64 } from '@core/lib';
import type { MemberKeyChanges } from './types';

/** Keeps the public key of everyone in the group of a call, in base64. */
export const createMemberKeys = () => {
  let keys: Record<string, string> = {};

  return {
    get: () => keys,

    change: (changes: MemberKeyChanges) => {
      const next = new Map(Object.entries(keys));

      for (const [userId, key] of Object.entries(changes)) {
        if (key && key.byteLength > 0) {
          next.set(userId, toBase64(new Uint8Array(key)));
        } else {
          next.delete(userId);
        }
      }

      keys = Object.fromEntries(next);
    },
  };
};
