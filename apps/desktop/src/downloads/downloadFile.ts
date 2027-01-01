import { net } from 'electron';
import { createHash } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { ReadableStream } from 'node:stream/web';

/** In milliseconds. After this long without anything new, the download isn't worth the wait. */
const STALLED_AFTER = 15_000;

export interface RemoteFile {
  url: string;
  sha256: string;
}

/** Says how many bytes came since the last time. */
export type OnBytes = (bytes: number) => void;

/** Downloads a file onto the disk. Throws when it isn't exactly the one that was expected, and it may not be used then. */
export const downloadFile = async ({ url, sha256 }: RemoteFile, path: string, onBytes: OnBytes) => {
  const controller = new AbortController();
  const abort = () => controller.abort();
  let timer = setTimeout(abort, STALLED_AFTER);

  const check = async function* (chunks: AsyncIterable<Uint8Array>) {
    const hash = createHash('sha256');

    for await (const chunk of chunks) {
      clearTimeout(timer);
      timer = setTimeout(abort, STALLED_AFTER);
      hash.update(chunk);
      onBytes(chunk.length);

      yield chunk;
    }

    if (hash.digest('hex') !== sha256) {
      throw new Error(`${url} isn't the file that was expected`);
    }
  };

  try {
    const response = await net.fetch(url, { signal: controller.signal, credentials: 'omit' });

    if (!response.ok || !response.body) {
      throw new Error(`${url}: ${response.status}`);
    }

    await mkdir(dirname(path), { recursive: true });
    await pipeline(Readable.fromWeb(response.body as ReadableStream<Uint8Array>), check, createWriteStream(path));
  } finally {
    clearTimeout(timer);
  }
};
