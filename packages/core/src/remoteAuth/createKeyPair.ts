import { fromBase64, toBase64, toBase64Url } from '@core/lib';

const ALGORITHM = { name: 'RSA-OAEP', hash: 'SHA-256' };

/** Discord encrypts everything for this login with the public key, so only this device can read it. */
export const createKeyPair = async () => {
  const { privateKey, publicKey } = await crypto.subtle.generateKey(
    { ...ALGORITHM, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) },
    false,
    ['encrypt', 'decrypt'],
  );

  const spki = await crypto.subtle.exportKey('spki', publicKey);
  const digest = await crypto.subtle.digest('SHA-256', spki);

  const decrypt = async (encrypted: string) => {
    return new Uint8Array(await crypto.subtle.decrypt(ALGORITHM, privateKey, fromBase64(encrypted)));
  };

  return {
    publicKey: toBase64(new Uint8Array(spki)),

    /** What the QR code has, so the phone knows which login it is. */
    fingerprint: toBase64Url(new Uint8Array(digest)),

    decrypt,
    decryptText: async (encrypted: string) => new TextDecoder().decode(await decrypt(encrypted)),
  };
};

export type KeyPair = Awaited<ReturnType<typeof createKeyPair>>;
