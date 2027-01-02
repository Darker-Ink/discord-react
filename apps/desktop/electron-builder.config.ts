import { Arch, type Configuration } from 'electron-builder';
import { addFfmpeg } from './scripts/addFfmpeg.mjs';
import { APP_ID } from './src/identity.ts';

/** From `scripts/release.mjs`, which makes the installers. */
const { INKCORD_VERSION: version, INKCORD_BUNDLED: isBundled } = process.env;

const config: Configuration = {
  appId: APP_ID,
  productName: 'Inkcord',

  extraMetadata: {
    // Otherwise the executable and data folder get the scoped package name.
    name: 'inkcord',
    description: 'A client for Discord',
    homepage: 'https://github.com/Darker-Ink/inkcord',
    author: { name: 'Darker-Ink', email: '45852757+Darker-Ink@users.noreply.github.com' },
    desktopName: `${APP_ID}.desktop`,
    version,
  },

  directories: { output: 'release' },
  files: ['dist/**', 'assets/icons/*.{ico,png}', 'assets/{badges,taskbar,tray}/**', 'package.json'],

  // A released app gets its web part and its updates from our server.
  extraResources: [isBundled ? { from: '../web/dist', to: 'web' } : { from: 'release/build.json', to: 'build.json' }],

  // Only ours. Discord's own belong to Discord's app.
  protocols: [{ name: 'Inkcord', schemes: ['inkcord'] }],

  npmRebuild: false,
  publish: null,

  afterPack: async ({ electronPlatformName, appOutDir, arch }) => {
    if (electronPlatformName === 'win32') {
      addFfmpeg(appOutDir, Arch[arch]);
    }
  },

  linux: {
    target: 'deb',
    icon: 'assets/icons/inkcord.png',
    category: 'Network;InstantMessaging',
    syncDesktopName: true,
    desktop: { entry: { GenericName: 'Internet Messenger' } },
  },

  deb: {
    appArmorProfile: 'linux/apparmor',

    // Electron's own, and what Discord's voice module needs.
    depends: [
      'libgtk-3-0',
      'libnotify4',
      'libnss3',
      'libxss1',
      'libxtst6',
      'xdg-utils',
      'libatspi2.0-0',
      'libuuid1',
      'libsecret-1-0',
      'libgbm1',
      'libasound2 | libasound2t64',
      'libpulse0',
    ],
  },

  mac: {
    target: 'dmg',
    icon: 'assets/icons/inkcord.icns',
    category: 'public.app-category.social-networking',

    // Without a certificate, it's only signed for the computer that it runs on. Macs don't start it otherwise.
    identity: '-',
    hardenedRuntime: false,

    extendInfo: {
      NSMicrophoneUsageDescription: 'So others hear you in calls and voice channels.',
      NSCameraUsageDescription: 'So others see you in calls and voice channels.',
    },
  },

  // Laid out like Discord's.
  dmg: {
    title: 'Inkcord',
    icon: 'assets/installer/volume.icns',
    background: 'assets/installer/background.png',
    window: { width: 512, height: 320 },
    iconSize: 128,
    iconTextSize: 16,

    contents: [
      { x: 140, y: 160, type: 'file' },
      { x: 372, y: 160, type: 'link', path: '/Applications' },
    ],
  },

  // `scripts/windowsInstaller.mjs` makes the installer.
  win: { target: 'dir', icon: 'assets/icons/inkcord.ico' },
};

export default config;
