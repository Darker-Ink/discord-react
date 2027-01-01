import { closeModal, DEFAULT_MODAL_CONTEXT, isModalOpen } from 'discord-mana';
import { defineModal } from '@/features/modals';
import { focusApp } from '@/shared/lib/focusApp';
import { navigate, requestClose } from './navigation/navigate';
import { resetWindow } from './navigation/windowStore';

const MODAL_KEY = 'user-settings';
const FIRST_PAGE = 'account_panel';

const settingsModal = defineModal(
  () => import('@/features/settings/components/window/UserSettingsModal').then((module) => module.UserSettingsModal),
  {
    modalKey: MODAL_KEY,

    // Not in the small window of a call.
    contextKey: DEFAULT_MODAL_CONTEXT,
    stackingBehavior: 'replaceAll',
    stackNextByDefault: true,
    onCloseRequest: requestClose,
    onCloseCallback: resetWindow,
  },
);

export const closeSettings = () => closeModal(MODAL_KEY);

/** Opens the user settings at any setting. The keys are in the files of the pages. */
export const openSettings = (key?: string) => {
  focusApp();

  if (!isModalOpen(MODAL_KEY)) {
    void settingsModal.open({ target: key ?? FIRST_PAGE });
  } else if (key !== undefined) {
    navigate(key);
  }
};
