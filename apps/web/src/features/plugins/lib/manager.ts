import type { PluginFile } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { Plugin } from '@discord/plugin-api';
import { forgetGroups, type PluginInfo } from '@discord/settings';
import { browserFiles } from './browserFiles';
import { importPlugin } from './importPlugin';
import { findPlugin, pluginsStore, updatePlugin, type InstalledPlugin } from './pluginsStore';
import { runPlugin, type RunningPlugin } from './runPlugin';
import { forgetPlugin, getSavedPlugins, savePlugin } from './savedPlugins';
import { getSettingsStart } from './settingsStart';
import { takeStartMark } from './startMark';

const files = window.desktop?.plugins ?? browserFiles;

const running = new Map<string, RunningPlugin>();

/** One after the other, or a plugin could start twice. */
let last: Promise<unknown> = Promise.resolve();

const inOrder = <Result>(action: () => Promise<Result>): Promise<Result> => {
  const result = last.then(action);

  last = result.catch(() => undefined);

  return result;
};

const describe = (error: unknown) => (error instanceof Error ? error.message : String(error));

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
  updatePlugin(file, { error: describe(error) });
};

const isIdTaken = (id: string, file: string) => {
  return [...running].some(([otherFile, other]) => otherFile !== file && other.id === id);
};

/** Shows the error on the plugin when it fails. Without a `plugin`, it's loaded from its file. */
const start = async (file: PluginFile, loaded?: Plugin) => {
  const { name } = file;

  stop(name);

  try {
    const plugin = loaded ?? (await importPlugin(file));
    const info = toInfo(plugin);

    savePlugin(name, { isOn: true, info });
    updatePlugin(name, { info, isOn: true, error: null });

    if (isIdTaken(info.id, name)) {
      throw new Error(intl.string(t.CLIENT_PLUGIN_ID_TAKEN));
    }

    const result = await runPlugin(plugin, { file: name, onError: (error) => fail(name, error) });

    running.set(name, result);
    updatePlugin(name, { settings: result.settings });
  } catch (error) {
    fail(name, error);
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

const findFile = async (name: string) => (await readFiles()).find((file) => file.name === name);

/** Starts the ones that are on. Nothing is loaded while there are none. */
export const startPlugins = () =>
  inOrder(async () => {
    const crashed = takeStartMark();
    const saved = getSavedPlugins();

    if (crashed && saved[crashed]) {
      savePlugin(crashed, { ...saved[crashed], isOn: false });
    }

    if (!crashed && !Object.values(getSavedPlugins()).some(({ isOn }) => isOn)) {
      return;
    }

    const found = await readFiles();

    if (crashed) {
      updatePlugin(crashed, { error: intl.string(t.CLIENT_PLUGIN_CRASHED) });
    }

    for (const file of found) {
      if (getSavedPlugins()[file.name]?.isOn) {
        await start(file);
      }
    }
  }).catch((error: unknown) => console.error("The plugins couldn't be started", error));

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
