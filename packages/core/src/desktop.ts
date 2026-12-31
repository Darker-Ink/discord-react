/** Where the token is between launches. In Electron it is encrypted, and never in the page's own storage. */
export interface TokenStore {
  load: () => Promise<string | null>;
  save: (token: string) => Promise<void>;
  clear: () => Promise<void>;

  /** False when the system can't encrypt it. Then it's only kept until the app closes. */
  isPersistent: () => Promise<boolean>;
}

/** `window.desktop` in the Electron app. */
export interface DesktopBridge {
  platform: 'darwin' | 'win32' | 'linux';
  versions: { electron: string; chrome: string };
  tokenStore: TokenStore;
}
