import { app } from 'electron';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { PINNED_MODULES } from './pinned';
import type { ModuleName, ModuleToInstall } from './types';

export const getModulesFolder = () => join(app.getPath('userData'), 'native-modules');

/** It only exists once everything in it is complete. */
export const getModuleFolder = ({ name, version }: ModuleToInstall) => join(getModulesFolder(), `${name}-${version}`);

export const getMissingModules = () => PINNED_MODULES.filter((pinned) => !existsSync(getModuleFolder(pinned)));

/** Where the installed ones are. */
export const getInstalledModules = (): Partial<Record<ModuleName, string>> => {
  const installed = PINNED_MODULES.map((pinned) => [pinned.name, getModuleFolder(pinned)] as const);

  return Object.fromEntries(installed.filter(([, folder]) => existsSync(folder)));
};
