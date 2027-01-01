/** Builds the app like a released one and starts it. It needs less memory and is faster than `dev.mjs`, without reloads. */
import electron from 'electron';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { addFfmpeg } from './addFfmpeg.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

const buildApp = async (folder) => {
  const script = "import('vite').then(({ createBuilder }) => createBuilder()).then((builder) => builder.buildApp())";

  // Each one in a process of its own, so that they run side by side.
  const build = spawn(process.execPath, ['--input-type=module', '--eval', script], {
    cwd: fileURLToPath(new URL(`../../${folder}`, import.meta.url)),
    stdio: 'inherit',
  });

  const [code] = await once(build, 'exit');

  if (code !== 0) {
    process.exit(1);
  }
};

await Promise.all([buildApp('web'), buildApp('desktop')]);

// Only Windows needs it. The installers have it from `electron-builder.config.ts`.
if (process.platform === 'win32') {
  addFfmpeg(dirname(electron), process.arch);
}

const app = spawn(electron, [...process.argv.slice(2), root], { stdio: 'inherit' });

app.once('exit', (code) => process.exit(code ?? 0));
