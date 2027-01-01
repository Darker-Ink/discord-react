import type { NativeVoice } from '@core/voice/native/types';

/** Where the token is between launches. In Electron it is encrypted, and never in the page's own storage. */
export interface TokenStore {
  load: () => Promise<string | null>;
  save: (token: string) => Promise<void>;
  clear: () => Promise<void>;
}

/** What's on the app's icon in the dock or taskbar. */
export interface DesktopBadge {
  /** -1 is for something unread without a mention. */
  count: number;

  /** A picture as a data URL, only used on Windows. It has no badges with numbers. */
  overlay: string | null;

  /** What a screen reader says for the picture. */
  description: string;
}

/** The functions with a name are for a pop-out window, and for the app's own window without one. */
export interface DesktopWindow {
  minimize: (name?: string) => void;

  /** Or back to how it was. */
  maximize: (name?: string) => void;

  close: (name?: string) => void;

  /** Brings it to the front. */
  focus: (name?: string) => void;

  /** The page opens a window with this name right after it. No other windows are allowed. */
  allowPopout: (name: string) => void;

  /** Keeps a window in front of other apps, or not anymore. Without the name of a pop-out it's the app's own. */
  setOnTop: (isOnTop: boolean, name?: string) => void;

  /** Lets the taskbar button blink until the user is back. Only on Windows, and only behind other windows. */
  flash: () => void;

  setBadge: (badge: DesktopBadge) => void;

  /** How large everything in it is, in percent. */
  setZoom: (percent: number) => void;

  /** The window stays open until the listener is done, or a moment at most. */
  onClose: (listener: () => Promise<void>) => void;
}

/** What the user does outside of the app, for their status. */
export interface DesktopPower {
  /** How long nobody used the computer, in milliseconds. */
  getIdleTime: () => Promise<number>;

  /** The computer goes to sleep or is locked, or is back. */
  onChange: (listener: (state: PowerState) => void) => void;
}

export interface PowerState {
  isAsleep: boolean;
  isLocked: boolean;
}

/** Keys that work while another app is in front. */
export interface GlobalShortcut {
  id: string;

  /** The keys the way Electron writes them, like `Control+Shift+M`. */
  accelerator: string;
}

export interface DesktopShortcuts {
  /** In place of the ones from before. */
  set: (shortcuts: GlobalShortcut[]) => void;

  /** Only while the app is behind other windows. */
  onPress: (listener: (id: string) => void) => void;
}

/** For streamer mode. */
export interface DesktopStreaming {
  /** Recordings don't show it. Does nothing on Linux. */
  hideWindow: (isHidden: boolean) => void;

  /** Starts or stops looking for OBS and the like. */
  watch: (isWatching: boolean) => void;

  onChange: (listener: (isStreaming: boolean) => void) => void;
}

export interface SystemSettings {
  opensOnStartup: boolean;

  /** When the system opens it. */
  startsMinimized: boolean;

  /** Closing the window keeps the app running. */
  minimizesToTray: boolean;

  usesHardwareAcceleration: boolean;
}

export interface TrayLabels {
  open: string;
  quit: string;
}

export interface DesktopSystem {
  getSettings: () => Promise<SystemSettings>;

  /** Changing the hardware acceleration starts the app again. */
  changeSettings: (changes: Partial<SystemSettings>) => Promise<void>;

  /** The menu of the icon in the tray. */
  setTrayLabels: (labels: TrayLabels) => void;
}

export type ScreenSourceKind = 'screen' | 'window';

/** A screen or window that can be shared. */
export interface ScreenSource {
  id: string;
  kind: ScreenSourceKind;
  name: string;

  /** What it looks like, as a data URL. */
  preview: string;

  /** The icon of its app, as a data URL. */
  icon: string | null;
}

/** What the next request for a screen gets: one from the list, or what the user picks in the system's own window. */
export type ScreenChoice = { id: string } | { picks: ScreenSourceKind };

export interface DesktopScreens {
  /** There's no list, because the system shows its own. */
  hasSystemPicker: boolean;

  /** Screens first. Windows of other apps before the app's own. */
  list: () => Promise<ScreenSource[]>;

  /** Call it before the page asks for a screen. Without it, that's refused. */
  choose: (choice: ScreenChoice) => Promise<void>;

  /** Whether the system lets the app see screens. Only Macs ask for it. */
  hasAccess: () => Promise<boolean>;

  /** Opens the settings of the system where the user allows it. */
  openSettings: () => void;
}

export interface PluginFile {
  /** Like `plugin.js`. */
  name: string;

  code: string;
}

/** The files of plugins. In Electron they're in a folder that the user can open. */
export interface PluginFiles {
  list: () => Promise<PluginFile[]>;

  /** Replaces one with the same name. */
  save: (file: PluginFile) => Promise<void>;

  remove: (name: string) => Promise<void>;
}

export interface DesktopPlugins extends PluginFiles {
  openFolder: () => void;
}

/** The Spotify app on this computer. */
export interface DesktopSpotify {
  isInstalled: () => Promise<boolean>;

  /** Shows something in the app. */
  open: (uri?: string) => void;
}

/** As JSON, the way Discord wants it, or why there's none. */
export type PasskeyAnswer = { credential: string } | { error: { name: string; message: string } };

/** Passkeys belong to Discord's own page, so the app's page can't ask for them itself. */
export interface DesktopPasskeys {
  /** What to ask for is JSON from Discord. */
  get: (challenge: string) => Promise<PasskeyAnswer>;

  create: (challenge: string) => Promise<PasskeyAnswer>;
}

export interface DesktopNative {
  voice: NativeVoice | null;
}

/** `window.desktop` in the Electron app. */
export interface DesktopBridge {
  platform: 'darwin' | 'win32' | 'linux';
  versions: { electron: string; chrome: string };
  tokenStore: TokenStore;
  window: DesktopWindow;
  power: DesktopPower;
  shortcuts: DesktopShortcuts;
  system: DesktopSystem;
  screens: DesktopScreens;
  streaming: DesktopStreaming;
  plugins: DesktopPlugins;
  spotify: DesktopSpotify;
  passkeys: DesktopPasskeys;

  /** Discord's own modules. Missing until they're there, and where they don't work. */
  native?: DesktopNative;
}
