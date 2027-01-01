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

export interface DesktopWindow {
  minimize: () => void;

  /** Or back to how it was. */
  maximize: () => void;

  close: () => void;

  /** Brings it to the front. */
  focus: () => void;

  /** Lets the taskbar button blink until the user is back. Only on Windows, and only behind other windows. */
  flash: () => void;

  setBadge: (badge: DesktopBadge) => void;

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

/** `window.desktop` in the Electron app. */
export interface DesktopBridge {
  platform: 'darwin' | 'win32' | 'linux';
  versions: { electron: string; chrome: string };
  tokenStore: TokenStore;
  window: DesktopWindow;
  power: DesktopPower;
  shortcuts: DesktopShortcuts;
  system: DesktopSystem;
}
