import { readdir, rm } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { getModuleFolder, getModulesFolder } from './folders';
import { PINNED_MODULES } from './pinned';

export { getInstalledModules } from './folders';
export { getModulePackages } from './modulePackages';

/** Older versions aren't used again. */
export const removeOldModules = async () => {
  const wanted = new Set(PINNED_MODULES.map((pinned) => basename(getModuleFolder(pinned))));
  const names = await readdir(getModulesFolder()).catch((): string[] => []);

  await Promise.all(
    names
      .filter((name) => !wanted.has(name))
      .map((name) => rm(join(getModulesFolder(), name), { recursive: true, force: true }).catch(() => undefined)),
  );
};
