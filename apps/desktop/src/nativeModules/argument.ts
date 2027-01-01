import type { ModuleName } from './types';

const PREFIX = '--native-modules=';

export type ModuleFolders = Partial<Record<ModuleName, string>>;

/** Tells a window's preload where the modules are. */
export const writeModulesArgument = (folders: ModuleFolders) => {
  return PREFIX + Buffer.from(JSON.stringify(folders)).toString('base64');
};

export const readModulesArgument = (): ModuleFolders => {
  const argument = process.argv.find((value) => value.startsWith(PREFIX));

  return argument ? (JSON.parse(Buffer.from(argument.slice(PREFIX.length), 'base64').toString()) as ModuleFolders) : {};
};
