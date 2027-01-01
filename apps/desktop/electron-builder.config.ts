import type { Configuration } from 'electron-builder';
import { APP_ID } from './src/identity.ts';

const config: Configuration = {
  appId: APP_ID,
  productName: 'Inkcord',

  extraMetadata: {
    // Otherwise the executable and data folder get the scoped package name.
    name: 'inkcord',
    desktopName: `${APP_ID}.desktop`,
  },

  directories: { output: 'release' },
  files: ['dist/**', 'package.json'],
  extraResources: [{ from: '../web/dist', to: 'web' }],
  npmRebuild: false,
  publish: null,

  linux: {
    target: 'AppImage',
    category: 'Network',
    syncDesktopName: true,
  },

  mac: {
    target: 'dmg',
    category: 'public.app-category.social-networking',

    extendInfo: {
      NSMicrophoneUsageDescription: 'So others hear you in calls and voice channels.',
      NSCameraUsageDescription: 'So others see you in calls and voice channels.',
    },
  },

  win: { target: 'nsis' },
};

export default config;
