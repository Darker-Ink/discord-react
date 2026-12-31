import { ipcMain, type IpcMainInvokeEvent } from 'electron';
import { isAppUrl } from '@desktop/appUrl';
import { TOKEN_CHANNELS } from './channels';
import { createTokenStore } from './createTokenStore';

/** Only the app's own page gets the token, not the embeds in it. */
const assertAllowed = ({ sender, senderFrame }: IpcMainInvokeEvent) => {
  if (!senderFrame || senderFrame !== sender.mainFrame || !isAppUrl(senderFrame.url)) {
    throw new Error('Not allowed');
  }
};

const handle = (channel: string, handler: (payload: unknown) => Promise<unknown>) => {
  ipcMain.handle(channel, (event, payload: unknown) => {
    assertAllowed(event);

    return handler(payload);
  });
};

/** Call this once the app is ready. */
export const serveTokenStore = () => {
  const store = createTokenStore();

  handle(TOKEN_CHANNELS.load, store.load);
  handle(TOKEN_CHANNELS.save, (token) => store.save(String(token)));
  handle(TOKEN_CHANNELS.clear, store.clear);
  handle(TOKEN_CHANNELS.isPersistent, store.isPersistent);
};
