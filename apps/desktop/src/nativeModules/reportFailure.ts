import { appendFileSync, readdirSync } from 'node:fs';
import { release, version } from 'node:os';
import { join } from 'node:path';
import type { ModuleName } from './types';

/** Libraries that other programs have too, so that it could be the wrong one. */
const SHARED_LIBRARIES = /(?:ffmpeg|mediapipe|vcruntime|msvcp|dbghelp)[^/\\]*$/i;

interface Report {
  sharedObjects?: string[];
}

/** The systems only say that something is missing. This has what it takes to find out what. */
const describe = (name: ModuleName, folder: string, error: unknown) => {
  const { sharedObjects = [] } = process.report.getReport() as Report;
  const { electron, chrome, node } = process.versions;

  return {
    time: new Date().toISOString(),
    module: name,
    error: String(error),
    system: `${version()} ${release()} ${process.arch}`,
    versions: { electron, chrome, node },
    files: readdirSync(folder),
    loaded: sharedObjects.filter((file) => SHARED_LIBRARIES.test(file)),
  };
};

/** Writes it to the console, and to `native-modules.log` in the folder of the modules. */
export const reportFailure = (name: ModuleName, folder: string, error: unknown) => {
  try {
    const report = JSON.stringify(describe(name, folder, error), null, 2);

    console.error(`Can't load ${name}`, report);
    appendFileSync(join(folder, '..', '..', 'native-modules.log'), `${report}\n`);
  } catch {
    console.error(`Can't load ${name}`, error);
  }
};
