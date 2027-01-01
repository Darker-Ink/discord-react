import { net } from 'electron';
import { createHash } from 'node:crypto';
import { mkdir, rename, rm } from 'node:fs/promises';
import { promisify } from 'node:util';
import { brotliDecompress } from 'node:zlib';
import { getModuleFolder } from './folders';
import type { ModuleToInstall } from './types';
import { untar } from './untar';

const decompress = promisify(brotliDecompress);

/** In milliseconds. After this long without anything new, the download isn't worth the wait. */
const STALLED_AFTER = 15_000;

/** What belongs to the module is in here. */
const FILES = 'files/';

/** Packages for parts of the modules that aren't used. */
const UNUSED = 'files/node_modules/';

const download = async ({ url, sha256 }: ModuleToInstall, onProgress: (bytes: number) => void) => {
  const controller = new AbortController();
  const abort = () => controller.abort();
  let timer = setTimeout(abort, STALLED_AFTER);

  try {
    const response = await net.fetch(url, { signal: controller.signal, credentials: 'omit' });

    if (!response.ok || !response.body) {
      throw new Error(`${url}: ${response.status}`);
    }

    const hash = createHash('sha256');
    const chunks: Uint8Array[] = [];
    const reader = response.body.getReader();

    for (let next = await reader.read(); !next.done; next = await reader.read()) {
      clearTimeout(timer);
      timer = setTimeout(abort, STALLED_AFTER);
      hash.update(next.value);
      chunks.push(next.value);
      onProgress(next.value.length);
    }

    if (hash.digest('hex') !== sha256) {
      throw new Error(`${url} isn't the file that was expected`);
    }

    return Buffer.concat(chunks);
  } finally {
    clearTimeout(timer);
  }
};

/** Downloads a module from Discord and unpacks it. Throws when it isn't exactly the pinned one. */
export const installModule = async (pinned: ModuleToInstall, onProgress: (bytes: number) => void) => {
  const folder = getModuleFolder(pinned);
  const unfinished = `${folder}.part`;
  const archive = await decompress(await download(pinned, onProgress));

  await rm(unfinished, { recursive: true, force: true });
  await mkdir(unfinished, { recursive: true });

  await untar(archive, unfinished, (name) => {
    return name.startsWith(FILES) && !name.startsWith(UNUSED) ? name.slice(FILES.length) : null;
  });

  await rename(unfinished, folder);
};
