import { copyFileSync, existsSync, renameSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** In bytes. Ours hands most of it on, so it's much smaller than Electron's. */
const LARGEST_OWN = 100_000;

/**
 * Puts our ffmpeg.dll in front of Electron's, so that Discord's voice module loads. See `ffmpeg/ffmpeg.c`. Only for
 * Windows, and it can run again after Electron was updated.
 */
export const addFfmpeg = (folder, arch) => {
  const library = join(folder, 'ffmpeg.dll');

  if (!existsSync(library) || statSync(library).size < LARGEST_OWN) {
    return;
  }

  renameSync(library, join(folder, 'electron_ffmpeg.dll'));
  copyFileSync(fileURLToPath(new URL(`../ffmpeg/win32-${arch}/ffmpeg.dll`, import.meta.url)), library);
};
