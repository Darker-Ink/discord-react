/**
 * Makes one file of each plugin in a folder: `node build.mjs src dist`. Names after that build only those plugins.
 * Folders in `src` are for what plugins share.
 */
import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, extname, join, resolve } from 'node:path';
import process from 'node:process';
import { pathToFileURL, URL } from 'node:url';

const [source, outDir, ...wanted] = process.argv.slice(2);

if (!source || !outDir) {
  throw new Error('Say where the plugins are and where the files go, like: node build.mjs src dist');
}

// The app's own Vite, so a plugin needs nothing installed.
const { resolve: find } = createRequire(new URL('../../apps/web/package.json', import.meta.url));
const { build } = await import(pathToFileURL(find('vite')).href);

const getId = (file) => basename(file, extname(file));

const files = readdirSync(source, { withFileTypes: true })
  .filter((entry) => entry.isFile() && /^\.tsx?$/.test(extname(entry.name)))
  .map(({ name }) => name)
  .filter((name) => !wanted.length || wanted.includes(getId(name)));

for (const file of files) {
  await build({
    configFile: false,
    root: resolve(source),
    logLevel: 'warn',

    resolve: {
      alias: {
        '@discord/plugin-api': join(import.meta.dirname, 'src/index.ts'),
        'react/jsx-runtime': join(import.meta.dirname, 'src/jsx-runtime.ts'),
      },
    },

    build: {
      minify: false,
      emptyOutDir: false,
      outDir: resolve(outDir),
      reportCompressedSize: false,
      lib: { entry: resolve(source, file), formats: ['es'], fileName: () => `${getId(file)}.js` },
    },
  });
}
