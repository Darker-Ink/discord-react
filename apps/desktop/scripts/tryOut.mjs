/**
 * Starts the built app, says what works of it on this computer, and takes a picture: `node scripts/tryOut.mjs
 * picture.png`. On Windows and macOS there's a picture of the whole screen too. It doesn't log in. Extra arguments go to Electron.
 */
import electron from 'electron';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { addFfmpeg } from './addFfmpeg.mjs';
import { pressKeys } from './pressKeys.mjs';
import { takePicture } from './takePicture.mjs';
import { trySpelling } from './trySpelling.mjs';

const PORT = 9333;
const SECOND = 1000;

/** The first start downloads the native modules. */
const LONGEST_START = 120 * SECOND;

/** For the login screen's artwork. */
const SETTLE_TIME = 5 * SECOND;

const [picture, ...args] = process.argv.slice(2);
const root = fileURLToPath(new URL('..', import.meta.url));
const program = process.env.INKCORD_PROGRAM ? [process.env.INKCORD_PROGRAM] : [electron, root];
const profile = await mkdtemp(join(tmpdir(), 'inkcord-'));

if (process.platform === 'win32' && !process.env.INKCORD_PROGRAM) {
  addFfmpeg(dirname(electron), process.arch);
}

const app = spawn(
  program[0],
  [...program.slice(1), `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, ...args],
  { stdio: 'inherit' },
);

let exitCode = null;

app.once('exit', (code, signal) => {
  exitCode = code ?? signal;
});

const findPage = async () => {
  const end = Date.now() + LONGEST_START;

  while (Date.now() < end && exitCode === null) {
    const pages = await fetch(`http://127.0.0.1:${PORT}/json`).then(
      (response) => response.json(),
      () => [],
    );

    // At the first start there's an empty page for a moment, see `moveOldStorage.ts`.
    const page = pages.find(({ url }) => url.startsWith('app://') && !url.endsWith('/blank'));

    if (page) {
      return page;
    }

    await wait(SECOND / 2);
  }

  throw new Error(exitCode === null ? 'The window never opened' : `The app ended with ${exitCode}`);
};

const connect = async (url) => {
  const socket = new WebSocket(url);
  const answers = new Map();
  let id = 0;

  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve);
    socket.addEventListener('error', reject);
  });

  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);

    if (message.method === 'Runtime.consoleAPICalled') {
      console.log('page:', ...message.params.args.map(({ value, description }) => value ?? description));
    }

    answers.get(message.id)?.(message.result);
    answers.delete(message.id);
  });

  // Nothing answers anymore once the page is gone.
  const closed = new Promise((_resolve, reject) => {
    socket.addEventListener('close', () => reject(new Error('The page closed')));
  });

  closed.catch(() => {});

  return (method, params = {}) => {
    id += 1;
    socket.send(JSON.stringify({ id, method, params }));

    return Promise.race([new Promise((resolve) => answers.set(id, resolve)), closed]);
  };
};

try {
  const send = await connect((await findPage()).webSocketDebuggerUrl);

  await send('Runtime.enable');
  await wait(SETTLE_TIME);

  const { result } = await send('Runtime.evaluate', {
    awaitPromise: true,
    returnByValue: true,
    expression: `(async () => ({
      platform: window.desktop.platform,
      versions: window.desktop.versions,
      codecs: (await window.desktop.native?.voice?.getCodecs())?.map(({ name }) => name) ?? null,
      settings: await window.desktop.system.getSettings(),
      screens: (await window.desktop.screens.list()).length,
    }))()`,
  });

  console.log(JSON.stringify(result.value ?? result, null, 2));

  const evaluate = async (expression) => (await send('Runtime.evaluate', { expression })).result.value;

  await pressKeys(evaluate);
  await trySpelling(send, evaluate);

  if (picture) {
    const { data } = await send('Page.captureScreenshot', { format: 'png' });

    await mkdir(dirname(picture), { recursive: true });
    await writeFile(picture, Buffer.from(data, 'base64'));
    takePicture(picture.replace(/png$/, 'jpg'));
  }

  if (!result.value) {
    process.exitCode = 1;
  }

  // Discord has its modules for everything that we build for, so it's a mistake of ours.
  if (!result.value?.codecs) {
    console.error("Discord's voice module doesn't work here");
    process.exitCode = 1;
  }
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  app.kill();
}
