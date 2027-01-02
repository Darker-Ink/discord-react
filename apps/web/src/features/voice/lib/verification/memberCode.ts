import { fromBase64, getReadableCode } from '@/features/voice/lib/privacyCode';
import { scrypt } from './scrypt';

const CODE_LENGTH = 45;
const FORMAT_VERSION = 0;

/** From Discord's protocol, so that every client gets the same code. */
const SALT = Uint8Array.of(36, 202, 177, 122, 122, 248, 236, 43, 130, 180, 18, 185, 45, 171, 25, 46);

const SCRYPT_OPTIONS = { cost: 16384, blockSize: 8, parallelism: 2, length: 64 };

export interface CallMember {
  userId: string;

  /** Their public key in base64. */
  key: string;
}

/** The version, the key and the id. */
const toBytes = ({ userId, key }: CallMember) => {
  const keyBytes = fromBase64(key);
  const bytes = new Uint8Array(2 + keyBytes.length + 8);
  const view = new DataView(bytes.buffer);

  view.setUint16(0, FORMAT_VERSION);
  bytes.set(keyBytes, 2);
  view.setBigUint64(2 + keyBytes.length, BigInt(userId));

  return bytes;
};

const compareBytes = (a: Uint8Array, b: Uint8Array) => {
  const index = a.findIndex((byte, position) => byte !== b[position]);

  return index === -1 ? a.length - b.length : a[index] - (b[index] ?? -1);
};

/** The same for both of them, so that they can read it to each other. */
export const getMemberCode = async (a: CallMember, b: CallMember) => {
  const [first, second] = [toBytes(a), toBytes(b)].sort(compareBytes);
  const both = new Uint8Array(first.length + second.length);

  both.set(first);
  both.set(second, first.length);

  return getReadableCode(await scrypt(both, SALT, SCRYPT_OPTIONS), CODE_LENGTH);
};
