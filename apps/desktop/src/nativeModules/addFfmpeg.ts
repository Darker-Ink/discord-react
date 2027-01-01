import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import forArm64 from '@desktop/nativeModules/ffmpeg/win32-arm64/ffmpeg.dll?inline';
import forX64 from '@desktop/nativeModules/ffmpeg/win32-x64/ffmpeg.dll?inline';

/** Says which Electron the copy is from. */
const VERSION_FILE = 'electron_ffmpeg.txt';

const readVersion = (folder: string) => {
  try {
    return readFileSync(join(folder, VERSION_FILE), 'utf8');
  } catch {
    return null;
  }
};

/**
 * On Windows the voice module needs more of FFmpeg than Electron has, so it doesn't load by itself. The `ffmpeg` folder has
 * the rest. Windows looks next to the module first, so it goes there, with a copy of Electron's.
 */
export const addFfmpeg = (folder: string) => {
  const version = process.versions.electron;

  if (process.platform !== 'win32' || readVersion(folder) === version) {
    return;
  }

  const library = process.arch === 'arm64' ? forArm64 : forX64;

  try {
    copyFileSync(join(dirname(process.execPath), 'ffmpeg.dll'), join(folder, 'electron_ffmpeg.dll'));
    writeFileSync(join(folder, 'ffmpeg.dll'), Buffer.from(library.slice(library.indexOf(',') + 1), 'base64'));
    writeFileSync(join(folder, VERSION_FILE), version);
  } catch (error) {
    console.error("Can't add FFmpeg to the voice module", error);
  }
};
