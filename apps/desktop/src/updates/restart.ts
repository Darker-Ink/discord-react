import { app } from 'electron';
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { BUILD } from './build';
import {
  getHostFolder,
  getHostProgram,
  getInstalledProgram,
  getStateFile,
  INSTALLED_PROGRAM,
  PROGRAM,
} from './folders';
import type { HelperOptions, Program } from './helperOptions';

const getArguments = () => process.argv.slice(app.isPackaged ? 1 : 2);

const getEnvironment = () => ({ ...process.env, [INSTALLED_PROGRAM]: getInstalledProgram() });

/** A Mac's program is in its bundle, which is replaced as a whole. */
const getProgram = (version: string): Program => {
  const isReplaced = process.platform === 'darwin' || version === BUILD!.version;

  return { path: isReplaced ? process.execPath : getHostProgram(version), args: getArguments() };
};

const getReplacement = (version: string): HelperOptions['replace'] => {
  if (process.platform !== 'darwin' || version === BUILD!.version) {
    return;
  }

  return { place: PROGRAM, next: getHostProgram(version), old: getHostProgram(BUILD!.version) };
};

/** Starts a version that didn't work yet once this one is closed, and this one again when it doesn't. */
const startWithHelper = (version: string) => {
  const options: HelperOptions = {
    stateFile: getStateFile(),
    closing: process.pid,
    program: getProgram(version),
    fallback: getProgram(BUILD!.version),
    replace: getReplacement(version),
    ...(process.platform !== 'darwin' && version !== BUILD!.version && { folder: getHostFolder(version) }),
  };

  spawn(process.execPath, [join(import.meta.dirname, 'helper.js'), JSON.stringify(options)], {
    detached: true,
    stdio: 'ignore',
    env: { ...getEnvironment(), ELECTRON_RUN_AS_NODE: '1' },
  }).unref();
};

/** Starts a version that worked before, right away. */
const startDirectly = (version: string) => {
  const { path, args } = getProgram(version);

  spawn(path, args, { detached: true, stdio: 'ignore', env: getEnvironment() }).unref();
};

/** Closes this app and opens another version. */
export const restartInto = (version: string, isProven: boolean) => {
  if (isProven && process.platform !== 'darwin') {
    startDirectly(version);
  } else {
    startWithHelper(version);
  }
};
