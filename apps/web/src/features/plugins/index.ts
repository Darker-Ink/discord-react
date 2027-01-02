export {
  finishStart,
  installPlugin,
  preparePlugins,
  refreshPlugins,
  reloadAfterCrash,
  removePlugin,
  startPlugins,
  stopAfterCrash,
  stopAfterError,
  turnOffPlugin,
  turnOnPlugin,
} from './lib/manager';

export { describePluginError } from './lib/PluginError';
export { usePlugin, usePlugins, type InstalledPlugin } from './lib/pluginsStore';
export { onPatchChange } from './patching';
