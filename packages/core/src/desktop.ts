/** What the desktop shell exposes to the web app as `window.desktop`. */
export interface DesktopBridge {
  platform: 'darwin' | 'win32' | 'linux';
  versions: { electron: string; chrome: string };
}
