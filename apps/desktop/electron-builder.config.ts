import type { Configuration } from 'electron-builder';
import { APP_ID } from './src/identity.ts';

const config: Configuration = {
  appId: APP_ID,
  productName: 'discord-react',

  extraMetadata: {
    // The scoped workspace name would otherwise end up in the executable and the user data folder.
    name: 'discord-react',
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
  },

  win: { target: 'nsis' },
};

export default config;
