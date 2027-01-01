import { createPrivateKey, sign, verify, type KeyObject } from 'node:crypto';
// eslint-disable-next-line no-restricted-imports -- Node doesn't read the path aliases.
import { PUBLIC_KEY } from '../../../packages/updates/src/publicKey.ts';

const TEST = Buffer.from('Is this the key that the app knows?');

const parse = (key: string) => {
  try {
    return createPrivateKey({ key: Buffer.from(key, 'base64'), type: 'pkcs8', format: 'der' });
  } catch {
    throw new Error("UPDATE_SIGNING_KEY isn't a key");
  }
};

/** Signs something and checks it in the way the app does. */
const isKnownToApp = (key: KeyObject) => {
  const publicKey = Buffer.from(PUBLIC_KEY ?? '', 'base64');

  return verify(null, TEST, { key: publicKey, type: 'spki', format: 'der' }, sign(null, TEST, key));
};

/** The key from UPDATE_SIGNING_KEY. Throws when the app wouldn't accept what it signs. */
export const loadSigningKey = () => {
  const { UPDATE_SIGNING_KEY: secret } = process.env;

  if (!secret) {
    throw new Error("UPDATE_SIGNING_KEY isn't set");
  }

  if (!PUBLIC_KEY) {
    throw new Error('The app has no public key yet');
  }

  const key = parse(secret);

  if (!isKnownToApp(key)) {
    throw new Error("UPDATE_SIGNING_KEY doesn't fit the public key in packages/updates");
  }

  return key;
};
