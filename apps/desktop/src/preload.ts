import type { DesktopBridge } from '@discord-react/core';
import { contextBridge } from 'electron';

const bridge: DesktopBridge = {
  platform: process.platform as DesktopBridge['platform'],
  versions: { electron: process.versions.electron, chrome: process.versions.chrome },
};

contextBridge.exposeInMainWorld('desktop', bridge);
