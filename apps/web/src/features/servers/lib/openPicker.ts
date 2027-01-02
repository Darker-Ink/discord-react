import { isLimited } from '@discord/core';
import { serverModals } from '@/features/servers/modals';
import { client } from '@/shared/lib/client';
import { currentServer } from '@/shared/lib/server/currentServer';
import { logInTo } from './addingAccount';

/** Only says that the picker was open, and never which server. */
const KEY = 'discord-react:is-picking-server';

/** After an account was used, the page can't reach other servers until it loads again. */
export const openPicker = () => {
  if (isLimited() || client.stores.session.getState().token !== null) {
    sessionStorage.setItem(KEY, 'true');
    void logInTo(currentServer);
  } else {
    void serverModals.picker.open();
  }
};

/** Opens it again when the page loaded for it. */
export const continuePicking = () => {
  if (sessionStorage.getItem(KEY) !== null) {
    sessionStorage.removeItem(KEY);
    void serverModals.picker.open();
  }
};
