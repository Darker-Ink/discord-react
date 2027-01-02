import type { ScreenChoice, ShareTarget } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { downloadApps } from '@/features/account/lib/toolModals';
import { defineAlert, defineModal } from '@/features/modals';
import { client } from '@/shared/lib/client';

/** Only the desktop app has it. Browsers show their own. */
export const goLiveModal = defineModal(() =>
  import('@/features/screen-share/components/GoLiveModal').then((module) => module.GoLiveModal),
);

const noPermission = defineAlert(() => ({
  title: intl.string(t.WARNING_SCREEN_RECORDING_PERMISSION_TITLE),
  subtitle: intl.string(t.WARNING_SCREEN_RECORDING_PERMISSION_BODY),
}));

export const screenShareUnavailable = defineAlert(() => ({
  title: intl.string(t.SCREENSHARE_UNAVAILABLE),
  subtitle: intl.string(t.SCREENSHARE_UNAVAILABLE_DOWNLOAD_APP),
  buttonText: intl.string(t.DOWNLOAD_APP),
  onConfirm: () => void downloadApps.open(),
}));

/** Whether the user shares something from this device. */
export const isSharing = () => {
  const { userId } = client.stores.ownVoice.getState();

  return Object.values(client.stores.streams.getState().streams).some(({ ownerId }) => ownerId === userId);
};

/** Starts to share something, or shares it instead of what's shared now. Call it in a click. */
export const share = (target: ShareTarget = {}) => {
  const usesSettings = window.desktop !== undefined;

  return isSharing() ? client.streams.change(target) : client.streams.start({ usesSettings, ...target });
};

/** For the desktop app, which chose what to share before it asks. Returns whether it worked. */
export const shareChoice = async (choice: ScreenChoice) => {
  await window.desktop?.screens.choose(choice);

  const problem = await share({ choice });

  // The system's own window can be closed, and that's fine.
  if (problem === 'denied' && 'id' in choice) {
    void noPermission.open();
  }

  return problem === null;
};

/** Lets the user choose what to share in their call or voice channel. Call it in a click. */
export const shareScreen = () => {
  if (window.desktop) {
    void goLiveModal.open();
  } else if (!client.voice.canShareScreen) {
    void screenShareUnavailable.open();
  } else {
    void share();
  }
};

/** Stops the user's own stream. */
export const stopSharing = () => client.streams.stopOwn();
