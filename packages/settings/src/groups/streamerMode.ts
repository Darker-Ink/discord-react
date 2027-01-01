import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { flag } from '@settings/definitions';

/** Only for this device, like in Discord. What's hidden only counts while it's on. */
export const streamerMode = defineSettings({
  id: 'streamerMode',
  title: t.STREAMER_MODE,
  hasOwnPage: true,
  settings: {
    isOn: flag(false),

    /** Goes on and off with OBS and the like. */
    isAutomatic: flag(true),

    hidesPersonalInfo: flag(true),
    hidesInvites: flag(true),
    mutesSounds: flag(true),
    mutesNotifications: flag(true),

    /** Other apps can't record the window. */
    hidesWindow: flag(false),
  },
});
