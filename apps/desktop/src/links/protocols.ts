import { app } from 'electron';
import { getInstalledProgram } from '@desktop/updates/folders';

const OWN = 'inkcord';
const DISCORD = 'discord';

/** What's behind them is never taken for an option of the app. */
const ARGUMENTS = ['--url', '--'];

const LINK = new RegExp(`^(${OWN}|${DISCORD}):`);

export const findLink = (values: string[]) => values.find((value) => LINK.test(value));

const register = (protocol: string) => {
  app.setAsDefaultProtocolClient(protocol, getInstalledProgram(), ARGUMENTS);
};

/** Lets links in browsers open the app. Discord's own go to Discord's app where that's installed. */
export const registerProtocols = () => {
  if (!app.isPackaged) {
    return;
  }

  register(OWN);

  if (app.getApplicationNameForProtocol(`${DISCORD}://`) === '') {
    register(DISCORD);
  }
};

/** For when the app is uninstalled. This leaves the ones of other apps alone. */
export const unregisterProtocols = () => {
  [OWN, DISCORD].forEach((protocol) => {
    app.removeAsDefaultProtocolClient(protocol, getInstalledProgram(), ARGUMENTS);
  });
};
