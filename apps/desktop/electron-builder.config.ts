import { Arch, type Configuration } from 'electron-builder';
import { addFfmpeg } from './scripts/addFfmpeg.mjs';
import { APP_ID } from './src/identity.ts';

/** Of a released app, which gets its web part and its updates from our server. Made by `scripts/release.mjs`. */
const version = process.env.INKCORD_VERSION;

const config: Configuration = {
  appId: APP_ID,
  productName: 'Inkcord',

  extraMetadata: {
    // Otherwise the executable and data folder get the scoped package name.
    name: 'inkcord',
    desktopName: `${APP_ID}.desktop`,
    ...(version && { version }),
  },

  directories: { output: 'release' },
  files: ['dist/**', 'assets/icons/*.png', 'assets/{badges,taskbar,tray}/**', 'package.json'],
  extraResources: [version ? { from: 'release/build.json', to: 'build.json' } : { from: '../web/dist', to: 'web' }],
  npmRebuild: false,
  publish: null,

  afterPack: async ({ electronPlatformName, appOutDir, arch }) => {
    if (electronPlatformName === 'win32') {
      addFfmpeg(appOutDir, Arch[arch]);
    }
  },

  linux: {
    target: 'AppImage',
    icon: 'assets/icons/inkcord.png',
    category: 'Network',
    syncDesktopName: true,
  },

  mac: {
    target: 'dmg',
    icon: 'assets/icons/inkcord.icns',
    category: 'public.app-category.social-networking',

    extendInfo: {
      NSMicrophoneUsageDescription: 'So others hear you in calls and voice channels.',
      NSCameraUsageDescription: 'So others see you in calls and voice channels.',
    },
  },

  win: { target: 'nsis', icon: 'assets/icons/inkcord.ico' },
};

export default config;
