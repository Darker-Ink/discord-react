import type { WebPreferences } from 'electron';
import { join } from 'node:path';
import { addFfmpeg } from './addFfmpeg';
import { writeModulesArgument } from './argument';
import { getInstalledModules } from './folders';

/**
 * The modules run in the window, next to the page, like in Discord's app. The page itself still can't reach them or
 * Node, only what the preload gives it. Without modules the window stays in its sandbox.
 */
export const getNativePreferences = (): WebPreferences => {
  const folders = getInstalledModules();

  if (Object.keys(folders).length === 0) {
    return {};
  }

  if (folders.discord_voice) {
    addFfmpeg(folders.discord_voice);
  }

  return {
    sandbox: false,
    preload: join(import.meta.dirname, 'nativePreload.cjs'),
    additionalArguments: [writeModulesArgument(folders)],
  };
};
