export {
  findUnchanged,
  finishStart,
  installPlugins,
  preparePlugins,
  refreshPlugins,
  reloadAfterCrash,
  removePlugin,
  startPlugins,
  stopAfterCrash,
  stopAfterError,
  turnOffPlugin,
  turnOnPlugins,
  watchPluginFiles,
  type InstallResult,
} from './lib/manager';

export { describePluginError } from './lib/PluginError';
export { usePlugin, usePlugins, type InstalledPlugin } from './lib/pluginsStore';
export { readPluginFiles, type PluginSource } from './lib/readPluginFiles';
export { onPatchChange } from './patching';
