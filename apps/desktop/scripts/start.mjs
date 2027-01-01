/** Builds the app like a released one and starts it. It needs less memory and is faster than `dev.mjs`, without reloads. */
import electron from 'electron';
import { spawn } from 'node:child_process';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { addFfmpeg } from './addFfmpeg.mjs';
import { buildApps } from './buildApps.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

await buildApps('web', 'desktop');

// Only Windows needs it. The installers have it from `electron-builder.config.ts`.
if (process.platform === 'win32') {
  addFfmpeg(dirname(electron), process.arch);
}

const app = spawn(electron, [...process.argv.slice(2), root], { stdio: 'inherit' });

app.once('exit', (code) => process.exit(code ?? 0));
