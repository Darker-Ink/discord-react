import { showToast } from 'discord-mana';

/** Browsers only offer a passkey to the site it was made on. */
export const showPasskeyNotice = () => {
  showToast({ text: 'Passkeys only work on discord.com.', toastKey: 'passkey' });
};
