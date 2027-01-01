import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { createBrotliDecompress } from 'node:zlib';

/** Brotli. With a hash, it throws when something else comes out. */
export const decompressFile = async (from: string, to: string, sha256?: string) => {
  const hash = createHash('sha256');

  const check = async function* (chunks: AsyncIterable<Uint8Array>) {
    for await (const chunk of chunks) {
      hash.update(chunk);

      yield chunk;
    }
  };

  await pipeline(createReadStream(from), createBrotliDecompress(), check, createWriteStream(to));

  if (sha256 && hash.digest('hex') !== sha256) {
    throw new Error(`${from} isn't the file that was expected`);
  }
};
