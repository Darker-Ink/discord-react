import { contextBridge } from 'electron';
import { dirname, join } from 'node:path';
import { readModulesArgument } from '@desktop/nativeModules/argument';
import { loadModule } from '@desktop/nativeModules/loadModule';
import { bridge } from './bridge';
import { createVoice } from './voice/createVoice';
import type { ProcessFinder } from './voice/desktopSource';
import type { VoiceModule } from './voice/module';

/** Where the voice module keeps its own files. It's next to the folder of the modules, which is cleaned up. */
const getDataFolder = () => join(dirname(readModulesArgument().discord_voice ?? ''), '..', 'voice-data');

const createNativeVoice = () => {
  const voice = loadModule<VoiceModule>('discord_voice');

  try {
    return voice && createVoice(voice, loadModule<ProcessFinder>('discord_utils'), getDataFolder());
  } catch (error) {
    console.error("The voice module doesn't start, so calls go through the browser", error);

    return null;
  }
};

contextBridge.exposeInMainWorld('desktop', { ...bridge, native: { voice: createNativeVoice() } });
