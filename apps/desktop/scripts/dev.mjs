import electron from 'electron';
import { spawn } from 'node:child_process';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBuilder, createServer } from 'vite';
import { addFfmpeg } from './addFfmpeg.mjs';

// Only Windows needs it. The installers have it from `electron-builder.config.ts`.
if (process.platform === 'win32') {
  addFfmpeg(dirname(electron), process.arch);
}

const desktopRoot = fileURLToPath(new URL('..', import.meta.url));
const webRoot = fileURLToPath(new URL('../../web', import.meta.url));

const server = await createServer({ root: webRoot });

await server.listen();
server.printUrls();

const watchers = [];
let electronProcess;
let restarting = false;

const shutdown = async () => {
  electronProcess?.kill();

  await Promise.all([server, ...watchers].map((running) => running.close()));

  process.exit();
};

const startElectron = () => {
  // Extra arguments go to Electron, e.g. `pnpm dev --remote-debugging-port=9222`.
  electronProcess = spawn(electron, [...process.argv.slice(2), desktopRoot], {
    stdio: 'inherit',
    env: { ...process.env, INKCORD_DEV_URL: server.resolvedUrls.local[0] },
  });

  electronProcess.once('exit', () => {
    if (!restarting) {
      return shutdown();
    }

    restarting = false;
    startElectron();
  });
};

// Electron starts again on exit, once the single instance lock is free.
const restartElectron = () => {
  restarting = true;
  electronProcess.kill();
};

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

const builder = await createBuilder({ root: desktopRoot, build: { watch: {} } });
const unbuilt = new Set(['main', 'helper', 'preload', 'nativePreload']);

for (const name of [...unbuilt]) {
  const watcher = await builder.build(builder.environments[name]);

  watchers.push(watcher);

  watcher.on('event', ({ code }) => {
    if (code !== 'END') {
      return;
    }

    unbuilt.delete(name);

    if (unbuilt.size > 0) {
      return;
    }

    if (electronProcess) {
      restartElectron();
    } else {
      startElectron();
    }
  });
}
