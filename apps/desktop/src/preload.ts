import type { DesktopBridge } from '@discord-react/core';
import { contextBridge, ipcRenderer } from 'electron';
import { TOKEN_CHANNELS } from './tokenStore/channels';

const bridge: DesktopBridge = {
  platform: process.platform as DesktopBridge['platform'],
  versions: { electron: process.versions.electron, chrome: process.versions.chrome },

  tokenStore: {
    load: () => ipcRenderer.invoke(TOKEN_CHANNELS.load),
    save: (token) => ipcRenderer.invoke(TOKEN_CHANNELS.save, token),
    clear: () => ipcRenderer.invoke(TOKEN_CHANNELS.clear),
    isPersistent: () => ipcRenderer.invoke(TOKEN_CHANNELS.isPersistent),
  },
};

contextBridge.exposeInMainWorld('desktop', bridge);
