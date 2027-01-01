/**
 * Runs without Electron, next to the app. It starts another version of the app, and the last one again when that fails.
 * The app can't do it itself: it has to be closed, so that the other one can use its data.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { mkdirSync, renameSync, rmSync } from 'node:original-fs';
import { dirname } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import type { HelperOptions, Program } from './helperOptions';
import { moveBack, readState, writeState } from './state';

const INTERVAL = 500;
const LONGEST_CLOSE = 30_000;

const { stateFile, closing, program, fallback, folder, replace } = JSON.parse(process.argv[2] ?? '{}') as HelperOptions;

const isRunning = (id: number) => {
  try {
    process.kill(id, 0);

    return true;
  } catch {
    return false;
  }
};

const waitForClose = async () => {
  const end = Date.now() + LONGEST_CLOSE;

  while (isRunning(closing) && Date.now() < end) {
    await wait(INTERVAL / 5);
  }
};

const move = (from: string, to: string) => {
  rmSync(to, { recursive: true, force: true });
  mkdirSync(dirname(to), { recursive: true });
  renameSync(from, to);
};

/** Only Macs have the app in one place. The old one is kept until the new one worked. */
const putInPlace = () => {
  if (!replace) {
    return;
  }

  move(replace.place, replace.old);

  try {
    renameSync(replace.next, replace.place);
  } catch (error) {
    renameSync(replace.old, replace.place);

    throw error;
  }
};

const start = ({ path, args }: Program) => {
  const { ELECTRON_RUN_AS_NODE: _isHelper, ...env } = process.env;
  const child = spawn(path, args, { detached: true, stdio: 'ignore', env });

  child.unref();

  return child;
};

/** The user or the system closed it. */
const CLOSING_SIGNALS = new Set(['SIGTERM', 'SIGINT', 'SIGHUP']);

/** Resolves with whether it worked. It did when someone closes it, even before it was ready. */
const watch = async (child: ChildProcess) => {
  let ended: boolean | null = null;

  child.once('error', () => (ended = false));
  child.once('exit', (code, signal) => (ended = code === 0 || CLOSING_SIGNALS.has(signal ?? '')));

  while (ended === null && !readState(stateFile).isProven) {
    await wait(INTERVAL);
  }

  return ended ?? true;
};

/** Unless the app went back by itself already. */
const forget = () => {
  const state = readState(stateFile);

  if (!state.isProven && state.previous) {
    writeState(stateFile, moveBack(state));
  }
};

const takeBack = () => {
  if (replace) {
    move(replace.place, replace.next);
    renameSync(replace.old, replace.place);
  }

  if (folder) {
    rmSync(folder, { recursive: true, force: true, maxRetries: 10, retryDelay: INTERVAL });
  }
};

const replaceAndStart = async () => {
  try {
    putInPlace();
  } catch {
    return false;
  }

  if (await watch(start(program))) {
    return true;
  }

  takeBack();

  return false;
};

await waitForClose();

if (!(await replaceAndStart())) {
  forget();
  start(fallback);
}
