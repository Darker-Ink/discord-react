import { closeModal, isModalOpen } from 'discord-mana';
import { KEYBOARD_SHORTCUTS_KEY, keyboardShortcuts } from './toolModals';

/** The list of all shortcuts. */
export const toggleKeyboardShortcuts = () => {
  if (isModalOpen(KEYBOARD_SHORTCUTS_KEY)) {
    closeModal(KEYBOARD_SHORTCUTS_KEY);
  } else {
    void keyboardShortcuts.open();
  }
};
