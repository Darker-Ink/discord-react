import { ipcMain, type IpcMainEvent, type IpcMainInvokeEvent } from 'electron';
import { isAppUrl } from './appUrl';

/** Only the app's own page can talk to the main process, not the embeds in it. */
const isAllowed = ({ sender, senderFrame }: IpcMainEvent | IpcMainInvokeEvent) => {
  return senderFrame !== null && senderFrame === sender.mainFrame && isAppUrl(senderFrame.url);
};

/** Answers the page. */
export const handle = (channel: string, handler: (payload: unknown) => unknown) => {
  ipcMain.handle(channel, (event, payload: unknown) => {
    if (!isAllowed(event)) {
      throw new Error('Not allowed');
    }

    return handler(payload);
  });
};

/** Hears from the page, without an answer. */
export const listen = (channel: string, listener: (event: IpcMainEvent, payload: unknown) => void) => {
  ipcMain.on(channel, (event, payload: unknown) => {
    if (isAllowed(event)) {
      listener(event, payload);
    }
  });
};
