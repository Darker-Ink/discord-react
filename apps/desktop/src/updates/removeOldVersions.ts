import { promises } from 'node:original-fs';
import { join } from 'node:path';
import { removeOldModules } from '@desktop/nativeModules';
import { BUILD } from './build';
import { getDownloadsFolder, getHostFolder, getHostsFolder } from './folders';
import { getState } from './installed';
import { keepWebParts } from './webPart';

// Electron's own functions for files take an `app.asar` for a folder.
const { readdir, rm } = promises;

const HOST = /^(?:app|new)-[\d.]+$/;

/** Once a version has worked, the ones before it only take up space. Nothing may be downloading meanwhile. */
export const removeOldVersions = async () => {
  const { current, isProven } = getState();

  if (!BUILD || !current || !isProven) {
    return;
  }

  const kept = new Set([BUILD.version, current.host].map(getHostFolder));
  const folders = await readdir(getHostsFolder()).catch((): string[] => []);

  // Windows keeps what's still in use. The next start tries again.
  for (const name of folders.filter((folder) => HOST.test(folder))) {
    const folder = join(getHostsFolder(), name);

    if (!kept.has(folder)) {
      await rm(folder, { recursive: true, force: true }).catch(() => undefined);
    }
  }

  await rm(getDownloadsFolder(), { recursive: true, force: true });
  await keepWebParts([current.release]);
  await removeOldModules();
};
