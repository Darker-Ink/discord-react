import type { Plugin } from '@discord/plugin-api';
import type { SettingsGroup } from '@discord/settings';
import { batchPatches } from '@/features/plugins/patching';
import { createPluginContext } from './createPluginContext';
import { markStarting, unmarkStarting } from './startMark';

export interface RunningPlugin {
  id: string;
  settings: SettingsGroup[];

  /** Needs the app's own code, unlike everything before it. Throws when it fails. */
  start: () => void;

  stop: () => void;
}

interface PrepareOptions {
  file: string;

  /** It failed after it started, while it was waiting for something. */
  onError: (error: unknown) => void;
}

/** Lets a plugin add its patches. Throws when that fails, and then nothing of it is left. */
export const preparePlugin = (plugin: Plugin, { file, onError }: PrepareOptions): RunningPlugin => {
  const cleanups: (() => void)[] = [];
  const settings: SettingsGroup[] = [];

  const attempt = (action: () => void) => {
    try {
      action();
    } catch (error) {
      console.error(`${plugin.manifest.name} couldn't clean up`, error);
    }
  };

  // The newest first, like they'd be undone by hand.
  const cleanUp = () => batchPatches(() => cleanups.splice(0).reverse().forEach(attempt));

  const context = createPluginContext({
    file,
    pluginId: plugin.manifest.id,
    onStop: (cleanup) => cleanups.push(cleanup),
    onSettings: (group) => settings.push(group),
  });

  const run = (action: () => void) => {
    markStarting(file);

    try {
      action();
    } catch (error) {
      cleanUp();

      throw error;
    } finally {
      unmarkStarting(file);
    }
  };

  run(() => batchPatches(() => plugin.patches?.(context)));

  return {
    id: plugin.manifest.id,
    settings,

    // The app doesn't wait for it.
    start: () => run(() => void plugin.start?.(context)?.catch(onError)),

    stop: () => {
      attempt(() => plugin.stop?.());
      cleanUp();
    },
  };
};
