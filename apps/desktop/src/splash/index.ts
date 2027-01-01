import { app, BrowserWindow } from 'electron';
import { getWindowIcon } from '@desktop/window/appIcon';
import font from '@discord-mana/tokens/fonts/gg-sans-500.woff2?inline';
import artwork from './connecting.webp?inline';
import styles from './splash.css?raw';

const SIZE = 300;

interface SplashState {
  status: string;

  /** In percent. */
  percent: number;
}

const PAGE = `<!doctype html>
<meta charset="utf-8" />
<title>${app.getName()}</title>
<style>${styles.replace('FONT', font)}</style>
<div>
  <img width="200" height="200" src="${artwork}" alt="" />
  <div class="text">
    <div class="status"></div>
    <div class="bar"><div class="fill"></div></div>
  </div>
</div>`;

const createScript = ({ status, percent }: SplashState) => `
  document.querySelector('.status').textContent = ${JSON.stringify(status)};
  document.querySelector('.fill').style.width = '${percent}%';
`;

/** The small window that shows while the app gets what it needs. */
export const openSplash = () => {
  let state: SplashState | null = null;
  let isLoaded = false;

  const window = new BrowserWindow({
    width: SIZE,
    height: SIZE,
    frame: false,
    resizable: false,
    show: false,
    backgroundColor: '#282b30',
    icon: getWindowIcon(),
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false },
  });

  const render = () => {
    if (state && isLoaded && !window.isDestroyed()) {
      void window.webContents.executeJavaScript(createScript(state));
    }
  };

  window.webContents.on('will-navigate', (event) => event.preventDefault());

  window.webContents.once('did-finish-load', () => {
    isLoaded = true;
    render();
    window.show();
  });

  void window.loadURL(`data:text/html;base64,${Buffer.from(PAGE).toString('base64')}`);

  return {
    update: (next: SplashState) => {
      state = next;
      render();
    },

    close: () => {
      if (!window.isDestroyed()) {
        window.destroy();
      }
    },
  };
};
