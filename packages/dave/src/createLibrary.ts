import type { EncryptionLibrary } from '@discord/core';
import { createCryptor } from './createCryptor';
import { createSession } from './createSession';
import { loadDave } from './loadDave';

export const createLibrary = async (): Promise<EncryptionLibrary> => {
  const dave = await loadDave();

  return {
    maxVersion: dave.MaxSupportedProtocolVersion(),
    createSession: (options) => createSession(dave, options),
    createCryptor,
  };
};
