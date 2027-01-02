import { openSettings } from '@/features/settings';

/** Goes from the modal to a part of the settings. */
export const openFromModal = (key: 'authorized_apps_category' | 'connections_category', closeModal: () => void) => {
  closeModal();
  openSettings(key);
};
