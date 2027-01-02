import type { PluginFile } from '@discord/core';
import { t } from '@discord/i18n';
import type { Plugin } from '@discord/plugin-api';
import { forgetGroups, type PluginInfo } from '@discord/settings';
import { batchPatches, getBlamed, getPatching, loadNames, setFailureHandler } from '@/features/plugins/patching';
import { browserFiles } from './browserFiles';
import { loadAppParts } from './getPart';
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

/** What was in the files of the ones that are on when they were last run. */
const loadedCode = new Map<string, string>();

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
const prepare = (name: string, plugin: Plugin) => {
  try {
    const info = toInfo(plugin);

    savePlugin(name, { isOn: true, info });
    updatePlugin(name, { info, isOn: true, error: null });

    if (isIdTaken(info.id, name)) {
      throw new PluginError(t.CLIENT_PLUGIN_ID_TAKEN);
    }

    running.set(name, preparePlugin(plugin, { file: name, onError: (error) => fail(name, error) }));
  } catch (error) {
    fail(name, error);
  }
};

interface FileToStart {
  file: PluginFile;

  /** What's in the file, when that's known already. */
  plugin?: Plugin;
}

/** Loads all of them first, so that the app only changes once. */
const prepareAll = async (files: FileToStart[]) => {
  const loaded = await Promise.allSettled(files.map(async ({ file, plugin }) => plugin ?? importPlugin(file)));

  await loadNames();

  batchPatches(() => {
    files.forEach(({ file: { name, code } }, index) => {
      const result = loaded[index]!;

      stop(name);
      loadedCode.set(name, code);

      if (result.status === 'fulfilled') {
        prepare(name, result.value);
      } else {
        fail(name, result.reason);
      }
    });
  });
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

const start = async (files: FileToStart[]) => {
  if (files.length > 0) {
    await prepareAll(files);
    await loadAppParts();
    files.forEach(({ file }) => startPrepared(file.name));
  }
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

    await prepareAll(found.filter(({ name }) => isOn(name)).map((file) => ({ file })));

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
export const turnOnPlugins = (names: string[]) =>
  inOrder(async () => {
    const found = (await readFiles()).filter(({ name }) => names.includes(name));

    found.forEach(({ name }) => updatePlugin(name, { isOn: true, error: null }));
    await start(found.map((file) => ({ file })));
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

/** Changed files of the plugins that are on run again. Ones that are off get theirs when they're turned on. */
const restartChanged = () =>
  inOrder(async () => {
    const found = await readFiles();
    const changed = found.filter(({ name, code }) => isOn(name) && loadedCode.get(name) !== code);

    await start(changed.map((file) => ({ file })));
  });

/** Lets the user change files in the folder while the app is open. Browsers don't have one. */
export const watchPluginFiles = () => window.desktop?.plugins.onChange(() => void restartChanged());

export interface InstallResult {
  /** What the plugin is called, or its file when nobody knows. */
  name: string;

  /** The file it's kept in. Missing when it was refused. */
  file?: string;

  outcome: 'installed' | 'updated' | 'unchanged' | 'refused';

  /** Why it was refused, for `describePluginError`. */
  reason?: unknown;
}

const toFileName = (id: string) => `${id}.js`;

/** Files of the same plugin. Some systems don't tell big and small letters apart in the names of files. */
const findInstalled = (id: string) => {
  const name = toFileName(id).toLowerCase();

  return (pluginsStore.getState().plugins ?? []).filter(({ info, file }) =>
    info ? info.id === id : file.toLowerCase() === name,
  );
};

/** Runs the file and keeps it. Throws when it isn't a plugin. The app's side of it starts later, with `toStart`. */
const install = async (
  { name: originalName, code }: PluginFile,
  takenIds: Set<string>,
  toStart: FileToStart[],
): Promise<InstallResult> => {
  const plugin = await importPlugin({ name: originalName, code });
  const info = toInfo(plugin);

  if (takenIds.has(info.id)) {
    throw new PluginError(t.CLIENT_PLUGIN_ID_TWICE);
  }

  takenIds.add(info.id);

  const old = findInstalled(info.id);
  const file = { name: old[0]?.file ?? toFileName(info.id), code };
  const wasOn = old.some((other) => other.isOn);

  await files.save(file);

  for (const other of old.slice(1)) {
    await remove(other.file);
  }

  savePlugin(file.name, { isOn: wasOn, info });
  await readFiles();
  updatePlugin(file.name, { info, isOn: wasOn, error: null });

  if (wasOn) {
    toStart.push({ file, plugin });
  }

  return { name: info.name, file: file.name, outcome: old.length > 0 ? 'updated' : 'installed' };
};

/** Splits them into the ones that are installed like this already, and the others. */
export const findUnchanged = (added: PluginFile[]) =>
  inOrder(async () => {
    const installed = new Map((await readFiles()).map(({ name, code }) => [code, name]));

    return {
      changed: added.filter(({ code }) => !installed.has(code)),

      unchanged: added.flatMap(({ name, code }): InstallResult[] => {
        const file = installed.get(code);

        return file ? [{ name: findPlugin(file)?.info?.name ?? name, file, outcome: 'unchanged' }] : [];
      }),
    };
  });

/**
 * Runs the files and keeps them. New plugins stay off. One with the same id is replaced, keeps its settings and runs
 * again when it's on.
 */
export const installPlugins = (added: PluginFile[]) =>
  inOrder(async () => {
    const takenIds = new Set<string>();
    const toStart: FileToStart[] = [];
    const results: InstallResult[] = [];

    await readFiles();

    for (const file of added) {
      try {
        results.push(await install(file, takenIds, toStart));
      } catch (reason) {
        results.push({ name: file.name, outcome: 'refused', reason });
      }
    }

    await start(toStart);

    return results;
  });
