import type { Plugin } from '@discord/plugin-api';
import type { SettingsGroup } from '@discord/settings';
import { markStarting, unmarkStarting } from './startMark';

export interface RunningPlugin {
  id: string;
  settings: SettingsGroup[];
  stop: () => void;
}

interface RunOptions {
  file: string;

  /** It failed after it started, while it was waiting for something. */
  onError: (error: unknown) => void;
}

/** Starts a plugin. Throws when that fails, and then nothing of it is left. */
export const runPlugin = async (plugin: Plugin, { file, onError }: RunOptions): Promise<RunningPlugin> => {
  const { createPluginContext } = await import('./createPluginContext');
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
  const cleanUp = () => cleanups.splice(0).reverse().forEach(attempt);

  const context = createPluginContext({
    pluginId: plugin.manifest.id,
    onStop: (cleanup) => cleanups.push(cleanup),
    onSettings: (group) => settings.push(group),
  });

  markStarting(file);

  try {
    // The app doesn't wait for it.
    void plugin.start(context)?.catch(onError);
  } catch (error) {
    cleanUp();

    throw error;
  } finally {
    unmarkStarting();
  }

  return {
    id: plugin.manifest.id,
    settings,

    stop: () => {
      attempt(() => plugin.stop?.());
      cleanUp();
    },
  };
};
