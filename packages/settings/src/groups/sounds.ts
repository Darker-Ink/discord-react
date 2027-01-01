import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { toggle } from '@settings/definitions';

export const sounds = defineSettings({
  id: 'sounds',
  title: t.NOTIFICATION_SOUNDS,
  hasOwnPage: true,
  settings: {
    message: toggle({ label: t.NEW_MESSAGE, default: true }),
    messageInView: toggle({ label: t.USER_SETTINGS_CURRENT_CHANNEL_NOTIFICATION_SETTING, default: false }),
    incomingRing: toggle({ label: t.SOUND_INCOMING_RING, default: true }),

    isMuted: toggle({
      label: t.SOUND_DISABLE_ALL,
      description: t.DISABLE_ALL_NOTIFICATION_SOUNDS_DESCRIPTION,
      default: false,
    }),
  },
});
