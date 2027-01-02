import type { PluginFile } from '@discord/core';
import { t } from '@discord/i18n';
import type { Plugin } from '@discord/plugin-api';
import { forgetGroups, type PluginInfo } from '@discord/settings';
import { getBlamed, getPatching, loadNames, setFailureHandler } from '@/features/plugins/patching';
import { browserFiles } from './browserFiles';
import { loadAppParts } from './createPluginContext';
import { getSourceName, importPlugin } from './importPlugin';
import { PluginError } from './PluginError';
import { findPlugin, pluginsStore, updatePlugin, type InstalledPlugin } from './pluginsStore';
import { preparePlugin, type RunningPlugin } from './preparePlugin';
import { forgetPlugin, getSavedPlugins, savePlugin } from './savedPlugins';
import { getSettingsStart } from './settingsStart';
import { markStarting, takeStartMark, unmarkAll } from './startMark';

/** In milliseconds. */
const START_TIME = 3000;

const files = window.desktop?.plugins ?? browserFiles;

const running = new Map<string, RunningPlugin>();

/** One after the other, or a plugin could start twice. */
let last: Promise<unknown> = Promise.resolve();

const inOrder = <Result>(action: () => Promise<Result>): Promise<Result> => {
  const result = last.then(action);

  last = result.catch(() => undefined);

  return result;
};

const toInfo = ({ manifest: { id, name, version, description, authors } }: Plugin): PluginInfo => ({
  id,
  name,
  version,
  description,
  authors: authors.map(String),
});

const stop = (file: string) => {
  running.get(file)?.stop();
  running.delete(file);
  updatePlugin(file, { settings: [] });
};

const fail = (file: string, error: unknown) => {
  console.error(`The plugin ${file} failed`, error);
  stop(file);
  updatePlugin(file, { error });
};

const isIdTaken = (id: string, file: string) => {
  return [...running].some(([otherFile, other]) => otherFile !== file && other.id === id);
};

/** Gets a plugin ready to start, with its patches. Shows the error on the plugin when that fails. */
const prepare = async (file: PluginFile, loaded?: Plugin) => {
  const { name } = file;

  stop(name);

  try {
    const plugin = loaded ?? (await importPlugin(file));
    const info = toInfo(plugin);

    savePlugin(name, { isOn: true, info });
    updatePlugin(name, { info, isOn: true, error: null });

    if (isIdTaken(info.id, name)) {
      throw new PluginError(t.CLIENT_PLUGIN_ID_TAKEN);
    }

    await loadNames();
    running.set(name, preparePlugin(plugin, { file: name, onError: (error) => fail(name, error) }));
  } catch (error) {
    fail(name, error);
  }
};

const startPrepared = (name: string) => {
  const plugin = running.get(name);

  try {
    plugin?.start();
    updatePlugin(name, { settings: plugin?.settings ?? [] });
  } catch (error) {
    fail(name, error);
  }
};

/** Without a `plugin`, it's loaded from its file. */
const start = async (file: PluginFile, loaded?: Plugin) => {
  await prepare(file, loaded);
  await loadAppParts();
  startPrepared(file.name);
};

/** Looks up what's installed, and stops what isn't anymore. */
const readFiles = async () => {
  const found = await files.list();
  const names = new Set(found.map(({ name }) => name));
  const saved = getSavedPlugins();

  Object.keys(saved)
    .filter((name) => !names.has(name))
    .forEach((name) => {
      stop(name);
      forgetPlugin(name);
    });

  pluginsStore.setState({
    plugins: found.map(
      ({ name }): InstalledPlugin =>
        findPlugin(name) ?? {
          file: name,
          info: saved[name]?.info ?? null,
          isOn: saved[name]?.isOn ?? false,
          error: null,
          settings: [],
        },
    ),
  });

  return found;
};

const findFile = async (name: string) => (await readFiles()).find((file) => file.name === name);

const turnOff = (name: string) => {
  const saved = getSavedPlugins()[name];

  if (saved) {
    savePlugin(name, { ...saved, isOn: false });
  }
};

const isOn = (name: string) => getSavedPlugins()[name]?.isOn ?? false;

/**
 * Loads the ones that are on and adds their patches, before the code of the app runs. Nothing is loaded while there are
 * none.
 */
export const preparePlugins = async () => {
  const crashed = takeStartMark();

  crashed.forEach(turnOff);

  if (!crashed.length && !Object.keys(getSavedPlugins()).some(isOn)) {
    return;
  }

  await inOrder(async () => {
    const found = await readFiles();

    crashed.forEach((name) => updatePlugin(name, { error: new PluginError(t.CLIENT_PLUGIN_CRASHED) }));

    for (const file of found.filter(({ name }) => isOn(name))) {
      await prepare(file);
    }

    // What they patched is only used from here on.
    getPatching().forEach(markStarting);
    window.addEventListener('pagehide', unmarkAll, { once: true });
  }).catch((error: unknown) => console.error("The plugins couldn't be loaded", error));
};

/** Starts the ones that are ready, before the app shows anything. */
export const startPlugins = async () => {
  if (running.size) {
    await loadAppParts();
    getRunning().forEach(startPrepared);
  }
};

const getRunning = () => [...running.keys()];

/** Some time after the app shows, so that a plugin that makes it hang is noticed too. */
export const finishStart = () => {
  setTimeout(unmarkAll, START_TIME);
};

const findCulprits = (error: unknown) => {
  const blamed = getBlamed(error);
  const stack = error instanceof Error ? (error.stack ?? '') : '';

  return getRunning().filter((name) => (blamed ? name === blamed : stack.includes(getSourceName(name))));
};

/** When nothing says which one it was, all of them: a patched value can break something far away from it. */
const findSuspects = (error: unknown) => {
  const culprits = findCulprits(error);

  return culprits.length ? culprits : [...getPatching()];
};

const stopAll = (names: string[], error: unknown) => {
  names.forEach((name) => fail(name, error));

  return names.length > 0;
};

/** Stops the plugins that broke a part of the app, which the rest survived. */
export const stopAfterError = (error: unknown) => stopAll(findCulprits(error), error);

/** Stops the plugins that broke all of it. False when there are none, so it's the app's own mistake. */
export const stopAfterCrash = (error: unknown) => stopAll(findSuspects(error), error);

/** When the app's code couldn't even run. It can't run twice, so the page loads again without them. */
export const reloadAfterCrash = (error: unknown) => {
  const suspects = findSuspects(error);

  if (!suspects.length) {
    throw error;
  }

  console.error('The app failed with its plugins', error);
  window.removeEventListener('pagehide', unmarkAll);
  unmarkAll();
  suspects.forEach(markStarting);
  window.location.reload();
};

setFailureHandler((name, error) => {
  if (running.has(name)) {
    fail(name, error);
  } else {
    console.error(`The plugin ${name} failed`, error);
  }
});

export const refreshPlugins = () => inOrder(readFiles);

/** Also loads it again when it's on already. */
export const turnOnPlugin = (name: string) =>
  inOrder(async () => {
    const file = await findFile(name);

    if (file) {
      updatePlugin(name, { isOn: true, error: null });
      await start(file);
    }
  });

export const turnOffPlugin = (name: string) =>
  inOrder(async () => {
    const { info } = findPlugin(name) ?? {};

    stop(name);
    updatePlugin(name, { isOn: false, error: null });

    if (info) {
      savePlugin(name, { isOn: false, info });
    }
  });

const remove = async (name: string) => {
  stop(name);
  await files.remove(name);
  forgetPlugin(name);
};

export const removePlugin = (name: string) =>
  inOrder(async () => {
    const id = findPlugin(name)?.info?.id;

    await remove(name);

    if (id) {
      forgetGroups(getSettingsStart(id));
    }

    await readFiles();
  });

/** Runs the file and keeps it. One with the same id is replaced. Throws when it isn't a plugin. */
export const installPlugin = (code: string, originalName: string) =>
  inOrder(async () => {
    const plugin = await importPlugin({ name: originalName, code });
    const { id } = plugin.manifest;
    const file = { name: `${id}.js`, code };
    const plugins = pluginsStore.getState().plugins ?? [];
    const old = plugins.filter(({ info, file: name }) => info?.id === id && name !== file.name);

    await files.save(file);

    for (const { file: name } of old) {
      await remove(name);
    }

    await readFiles();
    await start(file, plugin);
  });
