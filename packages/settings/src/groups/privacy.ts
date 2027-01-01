import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { toggle } from '@settings/definitions';

export const privacy = defineSettings({
  id: 'privacy',
  title: t.CLIENT_SETTINGS_PRIVACY,
  settings: {
    sendsTyping: toggle({
      label: t.CLIENT_SETTING_SEND_TYPING,
      description: t.CLIENT_SETTING_SEND_TYPING_DESCRIPTION,
      default: true,
    }),
  },
});
