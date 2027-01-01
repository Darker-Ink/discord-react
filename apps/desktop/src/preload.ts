import type { DesktopBridge, PowerState } from '@discord/core';
import { contextBridge, ipcRenderer, webFrame } from 'electron';
import { PLUGIN_CHANNELS } from './plugins/channels';
import { POWER_CHANNELS } from './power/channels';
import { SHORTCUT_CHANNELS } from './shortcuts/channels';
import { SPOTIFY_CHANNELS } from './spotify/channels';
import { STREAMING_CHANNELS } from './streaming/channels';
import { SYSTEM_CHANNELS } from './system/channels';
import { SCREEN_CHANNELS } from './screens/channels';
import { hasSystemPicker } from './screens/hasSystemPicker';
import { TOKEN_CHANNELS } from './tokenStore/channels';
import { WINDOW_CHANNELS } from './window/channels';

const bridge: DesktopBridge = {
  platform: process.platform as DesktopBridge['platform'],
  versions: { electron: process.versions.electron, chrome: process.versions.chrome },

  tokenStore: {
    load: () => ipcRenderer.invoke(TOKEN_CHANNELS.load),
    save: (token) => ipcRenderer.invoke(TOKEN_CHANNELS.save, token),
    clear: () => ipcRenderer.invoke(TOKEN_CHANNELS.clear),
  },

  window: {
    minimize: (name) => ipcRenderer.send(WINDOW_CHANNELS.minimize, name),
    maximize: (name) => ipcRenderer.send(WINDOW_CHANNELS.maximize, name),
    close: (name) => ipcRenderer.send(WINDOW_CHANNELS.close, name),
    focus: (name) => ipcRenderer.send(WINDOW_CHANNELS.focus, name),

    // The page waits for it, because the window opens next.
    allowPopout: (name) => void ipcRenderer.sendSync(WINDOW_CHANNELS.allowPopout, name),

    setOnTop: (isOnTop, name) => ipcRenderer.send(WINDOW_CHANNELS.setOnTop, { name, isOnTop }),
    flash: () => ipcRenderer.send(WINDOW_CHANNELS.flash),
    setBadge: (badge) => ipcRenderer.send(WINDOW_CHANNELS.setBadge, badge),
    setZoom: (percent) => webFrame.setZoomFactor(percent / 100),

    onClose: (listener) => {
      ipcRenderer.on(WINDOW_CHANNELS.closing, () => {
        void listener().finally(() => ipcRenderer.send(WINDOW_CHANNELS.readyToClose));
      });
    },
  },

  power: {
    getIdleTime: () => ipcRenderer.invoke(POWER_CHANNELS.getIdleTime),

    onChange: (listener) => {
      ipcRenderer.on(POWER_CHANNELS.change, (_event, state: PowerState) => listener(state));
    },
  },

  shortcuts: {
    set: (shortcuts) => ipcRenderer.send(SHORTCUT_CHANNELS.set, shortcuts),

    onPress: (listener) => {
      ipcRenderer.on(SHORTCUT_CHANNELS.press, (_event, id: string) => listener(id));
    },
  },

  system: {
    getSettings: () => ipcRenderer.invoke(SYSTEM_CHANNELS.getSettings),
    changeSettings: (changes) => ipcRenderer.invoke(SYSTEM_CHANNELS.changeSettings, changes),
    setTrayLabels: (labels) => ipcRenderer.send(SYSTEM_CHANNELS.setTrayLabels, labels),
  },

  screens: {
    hasSystemPicker: hasSystemPicker(),
    list: () => ipcRenderer.invoke(SCREEN_CHANNELS.list),
    choose: (choice) => ipcRenderer.invoke(SCREEN_CHANNELS.choose, choice),
    hasAccess: () => ipcRenderer.invoke(SCREEN_CHANNELS.hasAccess),
    openSettings: () => ipcRenderer.send(SCREEN_CHANNELS.openSettings),
  },

  plugins: {
    list: () => ipcRenderer.invoke(PLUGIN_CHANNELS.list),
    save: (file) => ipcRenderer.invoke(PLUGIN_CHANNELS.save, file),
    remove: (name) => ipcRenderer.invoke(PLUGIN_CHANNELS.remove, name),
    openFolder: () => ipcRenderer.send(PLUGIN_CHANNELS.openFolder),
  },

  spotify: {
    isInstalled: () => ipcRenderer.invoke(SPOTIFY_CHANNELS.isInstalled),
    open: (uri) => ipcRenderer.send(SPOTIFY_CHANNELS.open, uri),
  },

  streaming: {
    hideWindow: (isHidden) => ipcRenderer.send(STREAMING_CHANNELS.hideWindow, isHidden),
    watch: (isWatching) => ipcRenderer.send(STREAMING_CHANNELS.watch, isWatching),

    onChange: (listener) => {
      ipcRenderer.on(STREAMING_CHANNELS.change, (_event, isStreaming: boolean) => listener(isStreaming));
    },
  },
};

contextBridge.exposeInMainWorld('desktop', bridge);
