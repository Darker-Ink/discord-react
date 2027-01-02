import { isEqual, type TrayState } from '@discord/core';
import { intl } from '@discord/i18n';
import { branding, notifications } from '@discord/settings';
import { openSettings } from '@/features/settings';
import { client } from '@/shared/lib/client';
import { getTrayState, TRAY_STORES } from './getTrayState';

/** Keeps the icon in the tray of the desktop app and its menu up to date. */
export const startTray = () => {
  const tray = window.desktop?.tray;

  if (!tray) {
    return;
  }

  let shown: TrayState | undefined;

  const update = () => {
    const state = getTrayState();

    if (!isEqual(state, shown)) {
      shown = state;
      tray.update(state);
    }
  };

  tray.onAction((action) => {
    switch (action) {
      case 'toggleMute':
        client.voice.toggleSelfMute();

        break;

      case 'toggleDeafen':
        client.voice.toggleSelfDeaf();

        break;

      case 'openVoiceSettings':
        openSettings('voice_and_video_panel');
    }
  });

  TRAY_STORES.forEach((store) => store.subscribe(update));
  notifications.subscribe('unreadBadge', update);
  branding.subscribe('isDiscord', update);
  intl.onLocaleChange(update);
  update();
};
