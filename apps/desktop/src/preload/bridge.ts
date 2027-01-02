import type {
  ConnectedProgram,
  DesktopBridge,
  MenuPage,
  PowerState,
  SpellingResult,
  UpdateState,
  TaskbarButtonName,
  TrayAction,
} from '@discord/core';
import { ipcRenderer, webFrame } from 'electron';
import { FILE_CHANNELS } from '@desktop/files/channels';
import { LINK_CHANNELS } from '@desktop/links/channels';
import { MENU_CHANNELS } from '@desktop/menu/channels';
import { PASSKEY_CHANNELS } from '@desktop/passkeys/channels';
import { PLUGIN_CHANNELS } from '@desktop/plugins/channels';
import { PROGRAM_CHANNELS } from '@desktop/programs/channels';
import { POWER_CHANNELS } from '@desktop/power/channels';
import { SHORTCUT_CHANNELS } from '@desktop/shortcuts/channels';
import { SPOTIFY_CHANNELS } from '@desktop/spotify/channels';
import { STREAMING_CHANNELS } from '@desktop/streaming/channels';
import { SYSTEM_CHANNELS } from '@desktop/system/channels';
import { TASKBAR_CHANNELS } from '@desktop/taskbar/channels';
import { TEXT_CHANNELS } from '@desktop/text/channels';
import { TRAY_CHANNELS } from '@desktop/tray/channels';
import { SCREEN_CHANNELS } from '@desktop/screens/channels';
import { hasSystemPicker } from '@desktop/screens/hasSystemPicker';
import { TOKEN_CHANNELS } from '@desktop/tokenStore/channels';
import { UPDATE_CHANNELS } from '@desktop/updates/channels';
import { WINDOW_CHANNELS } from '@desktop/window/channels';

/** What the page can ask of the main process. */
export const bridge: DesktopBridge = {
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
    setBranding: (isDiscord) => ipcRenderer.send(WINDOW_CHANNELS.setBranding, isDiscord),
    setZoom: (percent) => webFrame.setZoomFactor(percent / 100),

    onClose: (listener) => {
      ipcRenderer.on(WINDOW_CHANNELS.closing, () => {
        void listener().finally(() => ipcRenderer.send(WINDOW_CHANNELS.readyToClose));
      });
    },
  },

  text: {
    correct: (word) => ipcRenderer.send(TEXT_CHANNELS.correct, word),
    edit: (edit) => ipcRenderer.send(TEXT_CHANNELS.edit, edit),
    setLanguages: (locales) => ipcRenderer.send(TEXT_CHANNELS.setLanguages, locales),
    setLearnedWords: (words) => ipcRenderer.send(TEXT_CHANNELS.setLearnedWords, words),

    onSpelling: (listener) => {
      ipcRenderer.removeAllListeners(TEXT_CHANNELS.spelling);
      ipcRenderer.on(TEXT_CHANNELS.spelling, (_event, result: SpellingResult) => listener(result));
    },
  },

  files: {
    save: (name, content) => ipcRenderer.invoke(FILE_CHANNELS.save, { name, content }),
  },

  programs: {
    listen: ({ onConnect, onDisconnect, onRequest }) => {
      ipcRenderer.on(PROGRAM_CHANNELS.connected, (_event, program: ConnectedProgram) => onConnect(program));
      ipcRenderer.on(PROGRAM_CHANNELS.disconnected, (_event, id: string) => onDisconnect(id));
      ipcRenderer.on(PROGRAM_CHANNELS.request, (_event, id: string, request: unknown) => onRequest(id, request));
      ipcRenderer.send(PROGRAM_CHANNELS.listen);
    },

    send: (id, message) => ipcRenderer.send(PROGRAM_CHANNELS.send, { id, message }),
    disconnect: (id, code, reason) => ipcRenderer.send(PROGRAM_CHANNELS.disconnect, { id, code, reason }),
  },

  menu: {
    onOpen: (listener) => {
      ipcRenderer.on(MENU_CHANNELS.open, (_event, page: MenuPage) => listener(page));
    },
  },

  links: {
    onOpen: (listener) => {
      ipcRenderer.removeAllListeners(LINK_CHANNELS.open);
      ipcRenderer.on(LINK_CHANNELS.open, (_event, link: string) => listener(link));
      ipcRenderer.send(LINK_CHANNELS.ready);
    },
  },

  power: {
    getIdleTime: () => ipcRenderer.invoke(POWER_CHANNELS.getIdleTime),
    keepScreenOn: (isOn) => ipcRenderer.send(POWER_CHANNELS.keepScreenOn, isOn),

    onChange: (listener) => {
      ipcRenderer.on(POWER_CHANNELS.change, (_event, state: PowerState) => listener(state));
    },
  },

  shortcuts: {
    set: (shortcuts) => ipcRenderer.send(SHORTCUT_CHANNELS.set, shortcuts),

    // Electron doesn't say when it's let go.
    onChange: (listener) => {
      ipcRenderer.on(SHORTCUT_CHANNELS.press, (_event, id: string) => {
        listener(id, true);
        listener(id, false);
      });
    },
  },

  system: {
    getSettings: () => ipcRenderer.invoke(SYSTEM_CHANNELS.getSettings),
    changeSettings: (changes) => ipcRenderer.invoke(SYSTEM_CHANNELS.changeSettings, changes),
  },

  tray: {
    update: (state) => ipcRenderer.send(TRAY_CHANNELS.update, state),

    onAction: (listener) => {
      ipcRenderer.on(TRAY_CHANNELS.action, (_event, action: TrayAction) => listener(action));
    },
  },

  taskbar: {
    setButtons: (buttons) => ipcRenderer.send(TASKBAR_CHANNELS.setButtons, buttons),

    // Only the last one counts.
    onClick: (listener) => {
      ipcRenderer.removeAllListeners(TASKBAR_CHANNELS.click);
      ipcRenderer.on(TASKBAR_CHANNELS.click, (_event, name: TaskbarButtonName) => listener(name));
    },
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

    onChange: (listener) => {
      ipcRenderer.removeAllListeners(PLUGIN_CHANNELS.change);
      ipcRenderer.on(PLUGIN_CHANNELS.change, () => listener());
    },
  },

  spotify: {
    isInstalled: () => ipcRenderer.invoke(SPOTIFY_CHANNELS.isInstalled),
    open: (uri) => ipcRenderer.send(SPOTIFY_CHANNELS.open, uri),
  },

  updates: {
    reportReady: () => ipcRenderer.send(UPDATE_CHANNELS.ready),
    check: () => ipcRenderer.send(UPDATE_CHANNELS.check),
    install: () => ipcRenderer.send(UPDATE_CHANNELS.install),

    onChange: (listener) => {
      ipcRenderer.on(UPDATE_CHANNELS.change, (_event, state: UpdateState) => listener(state));
    },
  },

  passkeys: {
    get: (challenge) => ipcRenderer.invoke(PASSKEY_CHANNELS.get, challenge),
    create: (challenge) => ipcRenderer.invoke(PASSKEY_CHANNELS.create, challenge),
  },

  streaming: {
    hideWindow: (isHidden) => ipcRenderer.send(STREAMING_CHANNELS.hideWindow, isHidden),
    watch: (isWatching) => ipcRenderer.send(STREAMING_CHANNELS.watch, isWatching),

    onChange: (listener) => {
      ipcRenderer.on(STREAMING_CHANNELS.change, (_event, isStreaming: boolean) => listener(isStreaming));
    },
  },
};
