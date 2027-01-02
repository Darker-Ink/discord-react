/** The first 32 bits after the point of a root. */
const getFraction = (root: number) => Math.floor((root % 1) * 2 ** 32);

const isPrime = (number: number) => {
  for (let divisor = 2; divisor * divisor <= number; divisor += 1) {
    if (number % divisor === 0) {
      return false;
    }
  }

  return true;
};

const PRIMES = Array.from({ length: 311 }, (_, index) => index + 2).filter(isPrime);

const START = PRIMES.slice(0, 8).map((prime) => getFraction(Math.sqrt(prime)));
const ROUNDS = PRIMES.slice(0, 64).map((prime) => getFraction(Math.cbrt(prime)));

const BLOCK_SIZE = 64;

const rotate = (word: number, bits: number) => (word >>> bits) | (word << (32 - bits));

/** The text, a one, zeros until the block is full, and the length. */
const toBlocks = (text: string) => {
  const bytes = new TextEncoder().encode(text);
  const blocks = new DataView(new ArrayBuffer(Math.ceil((bytes.length + 9) / BLOCK_SIZE) * BLOCK_SIZE));

  new Uint8Array(blocks.buffer).set(bytes);
  blocks.setUint8(bytes.length, 0x80);
  blocks.setUint32(blocks.byteLength - 4, bytes.length * 8);

  return blocks;
};

const addBlock = (state: number[], blocks: DataView, offset: number) => {
  const words = Array.from({ length: BLOCK_SIZE }, (_, index) =>
    index < 16 ? blocks.getInt32(offset + index * 4) : 0,
  );

  let [a, b, c, d, e, f, g, h] = state;

  for (let index = 0; index < BLOCK_SIZE; index += 1) {
    if (index >= 16) {
      const early = words[index - 15];
      const late = words[index - 2];

      words[index] =
        (words[index - 16] +
          (rotate(early, 7) ^ rotate(early, 18) ^ (early >>> 3)) +
          words[index - 7] +
          (rotate(late, 17) ^ rotate(late, 19) ^ (late >>> 10))) |
        0;
    }

    const first =
      (h + (rotate(e, 6) ^ rotate(e, 11) ^ rotate(e, 25)) + ((e & f) ^ (~e & g)) + ROUNDS[index] + words[index]) | 0;

    const second = ((rotate(a, 2) ^ rotate(a, 13) ^ rotate(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;

    [a, b, c, d, e, f, g, h] = [(first + second) | 0, a, b, c, (d + first) | 0, e, f, g];
  }

  return [a, b, c, d, e, f, g, h].map((word, index) => (word + state[index]) | 0);
};

/** For when the answer is needed right away, like in a click. `crypto.subtle` only has a promise for it. */
export const sha256 = (text: string) => {
  const blocks = toBlocks(text);
  let state = START;

  for (let offset = 0; offset < blocks.byteLength; offset += BLOCK_SIZE) {
    state = addBlock(state, blocks, offset);
  }

  return state.map((word) => (word >>> 0).toString(16).padStart(8, '0')).join('');
};
