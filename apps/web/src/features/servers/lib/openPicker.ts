import { isLimited } from '@discord/core';
import { serverModals } from '@/features/servers/modals';

/** Only says that the picker was open, and never which server. */
const KEY = 'discord-react:is-picking-server';

/** After an account on Discord was used, the page can't reach other servers until it loads again. */
export const openPicker = () => {
  if (isLimited()) {
    sessionStorage.setItem(KEY, 'true');
    location.reload();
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
