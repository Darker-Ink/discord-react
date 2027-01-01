import { createRequire } from 'node:module';
import { join } from 'node:path';
import { readModulesArgument } from './argument';
import { reportFailure } from './reportFailure';
import type { ModuleName } from './types';

const require = createRequire(__filename);

/** Loads the compiled part of a module. Null when it isn't installed or doesn't work on this computer. */
export const loadModule = <Module>(name: ModuleName): Module | null => {
  const folder = readModulesArgument()[name];

  if (!folder) {
    return null;
  }

  try {
    return require(join(folder, `${name}.node`)) as Module;
  } catch (error) {
    reportFailure(name, folder, error);

    return null;
  }
};
