import { t } from '@discord-react/intl';
import { defineSettings } from '@settings/defineSettings';
import { toggle } from '@settings/definitions';

export const sounds = defineSettings({
  id: 'sounds',
  title: t.NOTIFICATION_SOUNDS,
  hasOwnPage: true,
  settings: {
    message: toggle({ label: t.NEW_MESSAGE, default: true }),
    messageInView: toggle({ label: t.USER_SETTINGS_CURRENT_CHANNEL_NOTIFICATION_SETTING, default: false }),

    isMuted: toggle({
      label: t.SOUND_DISABLE_ALL,
      description: t.DISABLE_ALL_NOTIFICATION_SOUNDS_DESCRIPTION,
      default: false,
    }),
  },
});
