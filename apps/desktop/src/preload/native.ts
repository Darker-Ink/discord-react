import { contextBridge } from 'electron';
import { loadModule } from '@desktop/nativeModules/loadModule';
import { bridge } from './bridge';

const voice = loadModule<object>('discord_voice');
const utils = loadModule<object>('discord_utils');

console.log(`Native modules: voice ${voice !== null}, utils ${utils !== null}`);

contextBridge.exposeInMainWorld('desktop', bridge);
