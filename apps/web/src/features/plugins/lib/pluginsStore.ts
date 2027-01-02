import type { PluginInfo, SettingsGroup } from '@discord/settings';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';

/** A plugin on this device. */
export interface InstalledPlugin {
  /** The name of its file. */
  file: string;

  /** Null until the user agrees to run it, for files they put in the folder themselves. */
  info: PluginInfo | null;

  isOn: boolean;

  /** Why it isn't running although it's on, for `describePluginError`. Null when it's fine. */
  error: unknown;

  /** Only while it runs. */
  settings: SettingsGroup[];
}

interface PluginsState {
  /** Null until they were looked up. */
  plugins: InstalledPlugin[] | null;
}

export const pluginsStore = createStore<PluginsState>(() => ({ plugins: null }));

export const usePlugins = () => useStore(pluginsStore, ({ plugins }) => plugins);

export const usePlugin = (file: string | null) => {
  return useStore(pluginsStore, ({ plugins }) => plugins?.find((plugin) => plugin.file === file));
};

export const findPlugin = (file: string) => pluginsStore.getState().plugins?.find((plugin) => plugin.file === file);

/** Changes one that's in the list. */
export const updatePlugin = (file: string, changes: Partial<InstalledPlugin>) => {
  pluginsStore.setState(({ plugins }) => ({
    plugins: plugins && plugins.map((plugin) => (plugin.file === file ? { ...plugin, ...changes } : plugin)),
  }));
};
