import { contextBridge } from 'electron';
import { dirname, join } from 'node:path';
import { readModulesArgument } from '@desktop/nativeModules/argument';
import { loadModule } from '@desktop/nativeModules/loadModule';
import { bridge } from './bridge';
import { createGames } from './games/createGames';
import type { GameFinder } from './games/module';
import { createShortcuts, type InputListener } from './shortcuts/createShortcuts';
import { createVoice } from './voice/createVoice';
import type { ProcessFinder } from './voice/desktopSource';
import type { VoiceModule } from './voice/module';

/** Where the voice module keeps its own files. It's next to the folder of the modules, which is cleaned up. */
const getDataFolder = () => join(dirname(readModulesArgument().discord_voice ?? ''), '..', 'voice-data');

type Utils = ProcessFinder & InputListener & GameFinder;

let utils: Utils | null | undefined;

/**
 * What finds running programs, and hears keys in other apps. It isn't loaded before it's needed, as a Mac then
 * asks the user whether the app may hear them.
 */
const getUtils = () => {
  if (utils === undefined) {
    utils = loadModule<Utils>('discord_utils');
  }

  return utils;
};

const createNativeVoice = () => {
  const voice = loadModule<VoiceModule>('discord_voice');

  try {
    return voice && createVoice(voice, getUtils, getDataFolder());
  } catch (error) {
    console.error("The voice module doesn't start, so calls go through the browser", error);

    return null;
  }
};

contextBridge.exposeInMainWorld('desktop', {
  ...bridge,
  shortcuts: createShortcuts(getUtils, bridge.shortcuts),
  native: { voice: createNativeVoice(), games: createGames(getUtils) },
});
