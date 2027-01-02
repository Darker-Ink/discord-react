const WORDS_PER_BLOCK = 16;
const PAUSE_AFTER = 10;

/** What each quarter of a round mixes: a word, and the two before it in its row or column. */
const ROUND = [
  [0, 4, 8, 12],
  [5, 9, 13, 1],
  [10, 14, 2, 6],
  [15, 3, 7, 11],
  [0, 1, 2, 3],
  [5, 6, 7, 4],
  [10, 11, 8, 9],
  [15, 12, 13, 14],
];

const rotate = (word: number, bits: number) => (word << bits) | (word >>> (32 - bits));

/** Salsa20/8, which changes `state` in place. */
const mix = (state: Uint32Array, work: Uint32Array) => {
  work.set(state);

  for (let round = 0; round < 4; round += 1) {
    for (const [a, b, c, d] of ROUND) {
      work[b] ^= rotate((work[a] + work[d]) | 0, 7);
      work[c] ^= rotate((work[b] + work[a]) | 0, 9);
      work[d] ^= rotate((work[c] + work[b]) | 0, 13);
      work[a] ^= rotate((work[d] + work[c]) | 0, 18);
    }
  }

  for (let index = 0; index < WORDS_PER_BLOCK; index += 1) {
    state[index] += work[index];
  }
};

const derive = async (password: BufferSource, salt: BufferSource, length: number) => {
  const key = await crypto.subtle.importKey('raw', password, 'PBKDF2', false, ['deriveBits']);

  return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 1 }, key, length * 8);
};

interface ScryptOptions {
  /** How often it's mixed, a power of two. */
  cost: number;

  blockSize: number;
  parallelism: number;

  /** In bytes. */
  length: number;
}

/**
 * Turns bytes into others in a way that takes a lot of memory, so that nobody can try many of them. Browsers don't have
 * it. It lets the page go on while it works.
 */
export const scrypt = async (
  password: Uint8Array<ArrayBuffer>,
  salt: Uint8Array<ArrayBuffer>,
  { cost, blockSize, parallelism, length }: ScryptOptions,
) => {
  const size = 32 * blockSize;
  const mixed = new Uint32Array(await derive(password, salt, parallelism * size * 4));
  const memory = new Uint32Array(cost * size);
  const state = new Uint32Array(WORDS_PER_BLOCK);
  const work = new Uint32Array(WORDS_PER_BLOCK);
  let scratch = new Uint32Array(size);
  let pausedAt = performance.now();

  const pause = async () => {
    if (performance.now() - pausedAt > PAUSE_AFTER) {
      await new Promise((resolve) => setTimeout(resolve));
      pausedAt = performance.now();
    }
  };

  /** Mixes every block with the one before it. The even ones go first in the result. */
  const mixBlocks = (from: Uint32Array, to: Uint32Array) => {
    state.set(from.subarray(size - WORDS_PER_BLOCK));

    for (let block = 0; block < 2 * blockSize; block += 1) {
      for (let index = 0; index < WORDS_PER_BLOCK; index += 1) {
        state[index] ^= from[block * WORDS_PER_BLOCK + index];
      }

      mix(state, work);
      to.set(state, ((block >> 1) + (block % 2) * blockSize) * WORDS_PER_BLOCK);
    }
  };

  for (let lane = 0; lane < parallelism; lane += 1) {
    let current = mixed.slice(lane * size, (lane + 1) * size);

    for (let step = 0; step < cost; step += 1) {
      memory.set(current, step * size);
      mixBlocks(current, scratch);
      [current, scratch] = [scratch, current];

      if (step % 256 === 0) {
        await pause();
      }
    }

    for (let step = 0; step < cost; step += 1) {
      const from = (current[size - WORDS_PER_BLOCK] & (cost - 1)) * size;

      for (let index = 0; index < size; index += 1) {
        current[index] ^= memory[from + index];
      }

      mixBlocks(current, scratch);
      [current, scratch] = [scratch, current];

      if (step % 256 === 0) {
        await pause();
      }
    }

    mixed.set(current, lane * size);
  }

  return new Uint8Array(await derive(password, mixed, length));
};
