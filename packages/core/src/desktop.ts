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

  /** What a screen reader says for it. */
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

  /** Whether the windows, the dock and the tray have Discord's icons or the app's own. The app remembers it. */
  setBranding: (isDiscord: boolean) => void;

  /** How large everything in it is, in percent. */
  setZoom: (percent: number) => void;

  /** The window stays open until the listener is done, or a moment at most. */
  onClose: (listener: () => Promise<void>) => void;
}

/** What the user does outside of the app, for their status. */
export interface DesktopPower {
  /** How long nobody used the computer, in milliseconds. */
  getIdleTime: () => Promise<number>;

  /** Or lets it turn off by itself again. */
  keepScreenOn: (isOn: boolean) => void;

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

  /** The names that the page has for the keys, like `ctrl` and `m`, or `mouse4`. */
  keys: string[];

  /** The way Electron writes them, like `Control+Shift+M`. Null when it can't listen for them. */
  accelerator: string | null;

  /** In front too, and not only while the app is behind other windows. */
  isAlways: boolean;
}

export interface DesktopShortcuts {
  /** In place of the ones from before. */
  set: (shortcuts: GlobalShortcut[]) => void;

  /** Without Discord's module, a key is let go as soon as it's pressed. */
  onChange: (listener: (id: string, isPressed: boolean) => void) => void;
}

/** What the spell checker says about the word that was right-clicked. */
export interface SpellingResult {
  /** Empty when nothing is wrong with it. */
  word: string;

  corrections: string[];
}

export type TextEdit = 'cut' | 'copy' | 'paste';

export interface DesktopText {
  /** After each right click. In place of the one from before. */
  onSpelling: (listener: (result: SpellingResult) => void) => void;

  /** Puts another word in place of the one that was right-clicked. */
  correct: (word: string) => void;

  /** Like pressing the keys for it, so the text field needs the focus. */
  edit: (edit: TextEdit) => void;

  /** Like `en-GB`. Does nothing on a Mac, which finds the language by itself. */
  setLanguages: (locales: string[]) => void;

  /** What the user added to the dictionary. */
  setLearnedWords: (words: string[]) => void;
}

/** What the menu of the app leads to. */
export type MenuPage = 'settings' | 'help' | 'acknowledgements';

export interface DesktopMenu {
  onOpen: (listener: (page: MenuPage) => void) => void;
}

/** Links in other programs that open the app. */
export interface DesktopLinks {
  /** Also for the one that started the app. Call it once the page can go somewhere. */
  onOpen: (listener: (link: string) => void) => void;
}

/** A program on this computer that's connected to the client, like a game or an editor. */
export interface ConnectedProgram {
  /** Of the connection. */
  id: string;

  /** The id of its app on Discord. */
  applicationId: string;

  version: number;
}

export interface ProgramListeners {
  onConnect: (program: ConnectedProgram) => void;
  onDisconnect: (id: string) => void;
  onRequest: (id: string, request: unknown) => void;
}

/** What Discord calls RPC: programs that talk to the client, for example to show what the user does in them. */
export interface DesktopPrograms {
  /** Lets programs connect. Those that were connected have to do it again. */
  listen: (listeners: ProgramListeners) => void;

  send: (id: string, message: unknown) => void;
  disconnect: (id: string, code: number, reason: string) => void;
}

export interface DesktopFiles {
  /** Asks the user where. False when they cancel. */
  save: (name: string, content: ArrayBuffer) => Promise<boolean>;
}

/** A game that the desktop app looks for. */
export interface KnownGame {
  /** Discord's. */
  id: string;

  name: string;

  /** The names of its programs, like `game.exe` or `folder/game.exe`. */
  executables: string[];

  /** What the program has to be started with. */
  cmdLine: string | null;

  thirdPartySkus: { distributor: string; id?: string | null; sku?: string | null }[];
}

/** A program that's open, which may be a game. */
export interface RunningProgram {
  pid: number;

  /** Discord's id of the game. Null for other programs. */
  gameId: string | null;

  name: string;
  exePath: string;
  cmdLine: string;

  /** When it was last in front, in milliseconds. */
  lastFocused: number | null;

  isLauncher: boolean;

  /** It's no game, as far as the module can tell. */
  isHidden: boolean;

  /** Where the game is from, when it wasn't found by its program. */
  distributor: string | null;
}

/** A program that the user wants to be a game. */
export type AddedProgram = Pick<RunningProgram, 'gameId' | 'name' | 'exePath' | 'cmdLine'>;

/** Finds the games that the user plays. */
export interface DesktopGames {
  /** The program of a window, from its id in `screens.list`. Null when that isn't known. */
  getWindowProcess: (sourceId: string) => number | null;

  /** Looks for these every few seconds. In place of the ones from before. */
  watch: (games: KnownGame[], onChange: (running: RunningProgram[]) => void) => void;

  setAdded: (programs: AddedProgram[]) => void;

  /** All other programs with a window. Null stops it. */
  watchOthers: (onChange: ((programs: RunningProgram[]) => void) | null) => void;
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

export interface DesktopSystem {
  getSettings: () => Promise<SystemSettings>;

  /** Changing the hardware acceleration starts the app again. */
  changeSettings: (changes: Partial<SystemSettings>) => Promise<void>;
}

export type TrayIcon = 'default' | 'unread' | 'connected' | 'speaking' | 'muted' | 'deafened';

/** Something in the menu with a check mark. */
export interface TrayToggle {
  label: string;
  isOn: boolean;

  /** Others muted the user, so they can't change it. */
  isDisabled: boolean;
}

export interface TrayState {
  icon: TrayIcon;

  labels: {
    open: string;
    checkForUpdates: string;
    acknowledgements: string;
    quit: string;

    /** Shows once, when the closed window stays in the tray for the first time. */
    closeHint: string;
  };

  /** Only while the user is in a call. */
  call: { mute: TrayToggle; deafen: TrayToggle; settings: string } | null;
}

/** What the page does for the menu. */
export type TrayAction = 'toggleMute' | 'toggleDeafen' | 'openVoiceSettings';

/** The icon next to the clock. Macs only have it during calls. */
export interface DesktopTray {
  update: (state: TrayState) => void;
  onAction: (listener: (action: TrayAction) => void) => void;
}

export type TaskbarButtonName = 'video' | 'mute' | 'deafen' | 'disconnect';

export interface TaskbarButton {
  name: TaskbarButtonName;
  tooltip: string;

  /** Shows its icon without the line through it. */
  isActive: boolean;

  isDisabled: boolean;
}

/** Under the preview of the window in the taskbar. Only Windows has them. */
export interface DesktopTaskbar {
  /** In place of the ones from before. */
  setButtons: (buttons: TaskbarButton[]) => void;

  /** In place of the one from before. */
  onClick: (listener: (name: TaskbarButtonName) => void) => void;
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

  /** Something in the folder changed. */
  onChange: (listener: () => void) => void;
}

/** The Spotify app on this computer. */
export interface DesktopSpotify {
  isInstalled: () => Promise<boolean>;

  /** Shows something in the app. */
  open: (uri?: string) => void;
}

/** A page is ready right away. The desktop app downloads its update first. */
export type UpdateState = 'none' | 'downloading' | 'ready';

/** Only released versions of the app update. Nothing happens in the others. */
export interface DesktopUpdates {
  /** Call it once the page shows something. Without it, a new version is taken for broken. */
  reportReady: () => void;

  /** The app also looks by itself from time to time. */
  check: () => void;

  onChange: (listener: (state: UpdateState) => void) => void;

  /** Closes the page, and maybe the app, and opens the new version. */
  install: () => void;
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
  games: DesktopGames;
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
  tray: DesktopTray;
  menu: DesktopMenu;
  taskbar: DesktopTaskbar;
  screens: DesktopScreens;
  streaming: DesktopStreaming;
  text: DesktopText;
  files: DesktopFiles;
  links: DesktopLinks;
  programs: DesktopPrograms;
  plugins: DesktopPlugins;
  spotify: DesktopSpotify;
  passkeys: DesktopPasskeys;
  updates: DesktopUpdates;

  /** Discord's own modules. Missing until they're there, and where they don't work. */
  native?: DesktopNative;
}
