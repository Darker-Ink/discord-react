import type { PasskeyAnswer } from '@discord/core';
import { BrowserWindow, session } from 'electron';
import { handle } from '@desktop/ipc';
import { DISCORD_ORIGIN } from '@desktop/network';
import { getMainWindow } from '@desktop/window';
import { PASSKEY_CHANNELS } from './channels';
import { chooseAccount } from './chooseAccount';

/** It's only in memory, and has nothing of the app's. */
const PARTITION = 'passkeys';

const getSession = () => {
  const own = session.fromPartition(PARTITION);

  if (!own.protocol.isProtocolHandled('https')) {
    own.on('select-webauthn-account', (_event, { accounts }, respond) => {
      void chooseAccount(accounts).then(respond, () => respond());
    });

    // An empty page is all there is. Nothing of it comes from or goes to a server.
    own.protocol.handle('https', () => new Response('<!doctype html>', { headers: { 'Content-Type': 'text/html' } }));
  }

  return own;
};

/** Passkeys only work for the page they were made on. The system shows its own window for them, in front of this one. */
const openPage = async () => {
  const parent = getMainWindow();

  const window = new BrowserWindow({
    ...(parent && { parent }),
    modal: parent !== null,
    width: 1,
    height: 1,
    opacity: 0,
    frame: false,
    hasShadow: false,
    resizable: false,
    skipTaskbar: true,
    webPreferences: { session: getSession(), contextIsolation: true, sandbox: true, nodeIntegration: false },
  });

  await window.loadURL(DISCORD_ORIGIN);

  // Without the focus it's refused.
  window.focus();

  return window;
};

/** Runs in the page. */
const createScript = (action: 'get' | 'create', challenge: string) => {
  const parse = action === 'get' ? 'parseRequestOptionsFromJSON' : 'parseCreationOptionsFromJSON';

  return `(async () => {
    try {
      const { publicKey } = JSON.parse(${JSON.stringify(challenge)});
      const credential = await navigator.credentials.${action}({ publicKey: PublicKeyCredential.${parse}(publicKey) });

      return { credential: JSON.stringify(credential) };
    } catch ({ name, message }) {
      return { error: { name, message } };
    }
  })()`;
};

const ask = async (action: 'get' | 'create', challenge: unknown): Promise<PasskeyAnswer> => {
  const window = await openPage();

  try {
    return (await window.webContents.executeJavaScript(createScript(action, String(challenge)), true)) as PasskeyAnswer;
  } finally {
    window.destroy();
  }
};

/** Lets the page use passkeys and security keys of the user's account. Call this once the app is ready. */
export const servePasskeys = () => {
  handle(PASSKEY_CHANNELS.get, (challenge) => ask('get', challenge));
  handle(PASSKEY_CHANNELS.create, (challenge) => ask('create', challenge));
};
