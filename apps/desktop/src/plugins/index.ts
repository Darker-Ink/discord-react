import type { PluginFile } from '@discord/core';
import { app, shell } from 'electron';
import { watch, type FSWatcher } from 'node:fs';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import { handle, listen } from '@desktop/ipc';
import { getMainWindow } from '@desktop/window';
import { PLUGIN_CHANNELS } from './channels';

const EXTENSION = '.js';

/** In milliseconds. A file changes several times while it's written. */
const SETTLE_TIME = 300;

let watcher: FSWatcher | null = null;
let timer: NodeJS.Timeout | undefined;

const getFolder = () => join(app.getPath('userData'), 'plugins');

const isPluginName = (name: string) => basename(name) === name && extname(name) === EXTENSION;

/** Throws for a path out of the folder. */
const getPath = (name: unknown) => {
  if (typeof name !== 'string' || !isPluginName(name)) {
    throw new Error('Not the name of a plugin');
  }

  return join(getFolder(), name);
};

const tellPage = () => {
  clearTimeout(timer);
  timer = setTimeout(() => getMainWindow()?.webContents.send(PLUGIN_CHANNELS.change), SETTLE_TIME);
};

/** Tells the page when files in the folder change, which has to be there. */
const watchFolder = () => {
  if (watcher) {
    return;
  }

  watcher = watch(getFolder(), tellPage);

  // Like when the folder is removed. The next look at it starts a new one.
  watcher.on('error', () => {
    watcher?.close();
    watcher = null;
  });
};

const list = async (): Promise<PluginFile[]> => {
  await mkdir(getFolder(), { recursive: true });
  watchFolder();

  const entries = await readdir(getFolder(), { withFileTypes: true });
  const names = entries.filter((entry) => !entry.isDirectory() && isPluginName(entry.name)).map(({ name }) => name);

  // One that can't be read doesn't hide the others.
  const files = await Promise.allSettled(
    names.map(async (name) => ({ name, code: await readFile(getPath(name), 'utf8') })),
  );

  return files.flatMap((file) => (file.status === 'fulfilled' ? file.value : []));
};

const save = async ({ name, code }: PluginFile) => {
  const path = getPath(name);

  await mkdir(getFolder(), { recursive: true });
  await writeFile(path, code);
};

const openFolder = async () => {
  await mkdir(getFolder(), { recursive: true });
  await shell.openPath(getFolder());
};

/** Lets the page keep its plugins in a folder that the user can open. Call this once the app is ready. */
export const servePlugins = () => {
  handle(PLUGIN_CHANNELS.list, list);
  handle(PLUGIN_CHANNELS.save, (file) => save(file as PluginFile));
  handle(PLUGIN_CHANNELS.remove, (name) => rm(getPath(name), { force: true }));
  listen(PLUGIN_CHANNELS.openFolder, () => void openFolder());
};
