const BLOCK_SIZE = 4;

const rotate = (value: number, bits: number) => (value << bits) | (value >>> (32 - bits));

const scramble = (block: number) => Math.imul(rotate(Math.imul(block, 0xcc9e2d51), 15), 0x1b873593);

/** MurmurHash3 for x86 with 32 bits, as an unsigned number. */
export const murmurHash = (text: string) => {
  const bytes = new TextEncoder().encode(text);
  const view = new DataView(bytes.buffer);
  const tailStart = bytes.length - (bytes.length % BLOCK_SIZE);

  let hash = 0;

  for (let offset = 0; offset < tailStart; offset += BLOCK_SIZE) {
    hash = Math.imul(rotate(hash ^ scramble(view.getUint32(offset, true)), 13), 5) + 0xe6546b64;
  }

  const tail = bytes.subarray(tailStart).reduce((block, byte, index) => block | (byte << (index * 8)), 0);

  hash ^= scramble(tail) ^ bytes.length;
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);

  return (hash ^ (hash >>> 16)) >>> 0;
};
