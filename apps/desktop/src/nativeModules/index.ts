import { readdir, rm } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { getMissingModules, getModuleFolder, getModulesFolder } from './folders';
import { installModule } from './installModule';
import { PINNED_MODULES } from './pinned';

export { getInstalledModules, getMissingModules } from './folders';

export interface InstallProgress {
  /** The one that's next, from 1. */
  current: number;

  total: number;

  /** In percent, of all of them together. */
  percent: number;
}

/** Older versions aren't used again. */
const removeOldModules = async () => {
  const wanted = new Set(PINNED_MODULES.map((pinned) => basename(getModuleFolder(pinned))));
  const names = await readdir(getModulesFolder()).catch((): string[] => []);

  await Promise.all(
    names
      .filter((name) => !wanted.has(name))
      .map((name) => rm(join(getModulesFolder(), name), { recursive: true, force: true }).catch(() => undefined)),
  );
};

/**
 * Gets Discord's native modules from Discord, which only happens after an update. The app works without them too, so
 * this never throws, and the next start tries again.
 */
export const installModules = async (onProgress: (progress: InstallProgress) => void) => {
  const missing = getMissingModules();
  const total = missing.reduce((sum, { size }) => sum + size, 0);
  let current = 0;
  let loaded = 0;

  const report = () => onProgress({ current, total: missing.length, percent: (loaded / total) * 100 });

  for (const pinned of missing) {
    current += 1;
    report();

    try {
      await installModule(pinned, (bytes) => {
        loaded += bytes;
        report();
      });
    } catch (error) {
      console.error(`Can't install ${pinned.name}`, error);

      return;
    }
  }

  await removeOldModules();
};
