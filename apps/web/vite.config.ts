import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
// eslint-disable-next-line no-restricted-imports -- Vite doesn't read the path aliases for its own config.
import { intl } from '../../packages/intl/build/plugin.ts';
import { appEntry } from './build/appEntry.ts';
import { createClassNames } from './build/classNames.ts';
import { getCommit } from './build/commit.ts';
import { clientProperties } from './build/clientProperties/index.ts';
import { devSourceMaps } from './build/devSourceMaps.ts';
import { fastConnect } from './build/fastConnect.ts';
import { homePage } from './build/homePage.ts';
import { siteHeaders } from './build/siteHeaders.ts';
import { patching } from './build/patching/index.ts';
import { version } from './build/version.ts';

/** Before it's minified, in bytes. */
const MAX_CHUNK_SIZE = 1_500_000;

/** `vite build --mode site`, for inkcord.discord-mana.dev. It has a home page too, which the desktop app doesn't need. */
const SITE = 'site';

const commit = getCommit();

const MANA_BASE = /packages[\\/]mana[\\/](components|icons|tokens)[\\/]/;

const MANA_MESSAGES = /packages[\\/]mana[\\/]messages[\\/]/;

const LANGUAGE = '\0virtual:intl/';

export default defineConfig(({ mode }) => ({
  plugins: [
    intl(),
    react(),
    patching(),
    appEntry(),
    clientProperties(),
    fastConnect(),
    devSourceMaps(),
    mode === SITE && [homePage(), siteHeaders(), version(commit)],
  ],
  define: { 'import.meta.env.COMMIT': JSON.stringify(commit) },
  resolve: { tsconfigPaths: true },

  // Workers can load parts of themselves later, like the languages for code.
  worker: { format: 'es', plugins: () => [] },

  css: { modules: { generateScopedName: createClassNames() } },

  build: {
    sourcemap: mode === SITE,

    // Without it, a change in one file gives a new name to every file that uses it.
    chunkImportMap: mode === SITE,

    rolldownOptions: {
      output: {
        // The worker's `keepOldFiles.ts` leaves these out.
        chunkFileNames: ({ facadeModuleId }) => {
          return `assets/${facadeModuleId?.startsWith(LANGUAGE) ? 'languages/' : ''}[name]-[hash].js`;
        },

        // Hundreds of small files that the start needs become a few large ones. All styles are in one, because files that are
        // split by size mix up which styles win.
        codeSplitting: {
          groups: [
            { name: 'styles', test: /\.css$/, tags: ['$initial'], priority: 2 },
            { name: 'libraries', test: /node_modules/, tags: ['$initial'], priority: 1, maxSize: MAX_CHUNK_SIZE },
            { name: 'mana', test: MANA_BASE, tags: ['$initial'], priority: 1, maxSize: MAX_CHUNK_SIZE },
            { name: 'messages', test: MANA_MESSAGES, tags: ['$initial'], priority: 1, maxSize: MAX_CHUNK_SIZE },
            { name: 'start', tags: ['$initial'], maxSize: MAX_CHUNK_SIZE },
          ],
        },

        // The groups don't keep the order by themselves.
        strictExecutionOrder: true,
      },
    },
  },
}));
