import { app, BrowserWindow } from 'electron';
import { getWindowIcon } from '@desktop/window/appIcon';
import font from '@discord-mana/tokens/fonts/gg-sans-500.woff2?inline';
import octopus from '@/shared/assets/brand/octopus.svg?inline';
import { getSavedSettings } from '@desktop/system/settingsFile';
import discordLogo from './connecting.webp?inline';
import styles from './splash.css?raw';
import { getStatusText, type SplashState } from './status';

const WIDTH = 300;
const HEIGHT = process.platform === 'darwin' ? 300 : 350;

const DISCORD_LOGO = `<img width="200" height="200" src="${discordLogo}" alt="" />`;
const OCTOPUS = `<img class="octopus" src="${octopus}" alt="" />`;

const createPage = () => `<!doctype html>
<meta charset="utf-8" />
<title>${app.getName()}</title>
<style>${styles.replace('FONT', font)}</style>
<div>
  ${getSavedSettings().hasDiscordBranding ? DISCORD_LOGO : OCTOPUS}
  <div class="text">
    <div class="status"></div>
    <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100">
      <div class="fill downloaded"></div>
      <div class="fill installed"></div>
    </div>
  </div>
</div>`;

const createScript = (state: SplashState) => {
  const { downloads, installs } = state.status === 'updating' ? state.progress : {};
  const text = JSON.stringify(getStatusText(state));

  return `
    document.querySelector('.status').textContent = ${text};
    document.querySelector('.bar').ariaLabel = ${text};
    document.querySelector('.bar').ariaValueNow = '${downloads?.percent ?? 0}';
    document.querySelector('.bar').style.visibility = '${downloads ? 'visible' : 'hidden'}';
    document.querySelector('.downloaded').style.width = '${downloads?.percent ?? 0}%';
    document.querySelector('.installed').style.width = '${installs?.percent ?? 0}%';
  `;
};

/** The small window that shows while the app gets what's new. */
export const openSplash = ({ isHidden }: { isHidden: boolean }) => {
  let state: SplashState = { status: 'checking' };
  let isLoaded = false;
  let isDone = false;

  const window = new BrowserWindow({
    width: WIDTH,
    height: HEIGHT,
    frame: false,
    resizable: false,
    show: false,
    backgroundColor: '#282b30',
    icon: getWindowIcon(),
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false },
  });

  const render = () => {
    if (isLoaded && !window.isDestroyed()) {
      void window.webContents.executeJavaScript(createScript(state));
    }
  };

  window.webContents.on('will-navigate', (event) => event.preventDefault());

  // Someone who closes it doesn't want the app to open.
  window.on('closed', () => {
    if (!isDone) {
      app.quit();
    }
  });

  window.webContents.once('did-finish-load', () => {
    isLoaded = true;
    render();

    if (!isHidden) {
      window.showInactive();
    }
  });

  void window.loadURL(`data:text/html;base64,${Buffer.from(createPage()).toString('base64')}`);

  return {
    show: (next: SplashState) => {
      state = next;
      render();
    },

    close: () => {
      isDone = true;

      if (!window.isDestroyed()) {
        window.destroy();
      }
    },
  };
};

export type Splash = ReturnType<typeof openSplash>;
