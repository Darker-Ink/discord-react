import { app } from 'electron';
import { accessSync, constants, existsSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { BUILD } from './build';

const getFolder = () => join(app.getPath('userData'), 'updates');

export const getStateFile = () => join(getFolder(), 'state.json');

/** Which files a release's web part has. */
export const getWebListFile = (release: number) => join(getFolder(), 'web', `${release}.json`);

export const getWebListsFolder = () => join(getFolder(), 'web');

/** The files of all web parts, by their hash. */
export const getFilesFolder = () => join(getFolder(), 'files');

/** For what isn't finished. */
export const getDownloadsFolder = () => join(getFolder(), 'downloads');

/** The name of a version's folder, like `app-0.1.40`. */
const getHostName = (version: string) => `app-${version}`;

/** What's replaced on a Mac, and the folder of the program elsewhere. */
export const PROGRAM =
  process.platform === 'darwin' ? join(process.execPath, '..', '..', '..') : dirname(process.execPath);

/** Windows has all versions next to each other. Elsewhere the app may not write to where it's installed. */
export const getHostsFolder = () => {
  return BUILD && basename(PROGRAM) === getHostName(BUILD.version) ? dirname(PROGRAM) : join(getFolder(), 'hosts');
};

export const getHostFolder = (version: string) => join(getHostsFolder(), getHostName(version));

/** The program of a version that isn't the running one. */
export const getHostProgram = (version: string) => {
  const folder = getHostFolder(version);

  return process.platform === 'darwin' ? join(folder, basename(PROGRAM)) : join(folder, basename(process.execPath));
};

export const hasHost = (version: string) => existsSync(getHostProgram(version));

/** A Mac's app is replaced where it is. That doesn't work from a disk image, or without the rights for the folder. */
export const canReplaceHost = () => {
  if (process.platform !== 'darwin') {
    return true;
  }

  try {
    accessSync(dirname(PROGRAM), constants.W_OK);
    accessSync(PROGRAM, constants.W_OK);

    return true;
  } catch {
    return false;
  }
};
