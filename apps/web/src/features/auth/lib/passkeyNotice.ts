/* eslint-disable text/no-hardcoded-text -- Discord does not have this state. Whether it stays is still open. */
import { showToast } from 'discord-mana';

/** Browsers only offer a passkey to the site it was made on. */
export const showPasskeyNotice = () => {
  showToast({ text: 'Passkeys only work on discord.com.', toastKey: 'passkey' });
};
