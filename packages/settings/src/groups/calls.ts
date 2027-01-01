import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { flag } from '@settings/definitions';

/** Only for this device, like in Discord. They're in the menus of a call. */
export const calls = defineSettings({
  id: 'calls',
  title: t.VOICE_AND_VIDEO_SETTINGS,
  hasOwnPage: true,
  settings: {
    /** Stops to show the user their own screen while they look at another window. */
    pauseOwnStream: flag(true),
  },
});
