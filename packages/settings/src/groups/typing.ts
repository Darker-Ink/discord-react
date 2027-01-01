import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { toggle } from '@settings/definitions';

export const typing = defineSettings({
  id: 'typing',
  title: t.CLIENT_SETTINGS_TYPING,
  settings: {
    showsOthers: toggle({
      label: t.CLIENT_SETTING_OTHERS_TYPING,
      description: t.CLIENT_SETTING_OTHERS_TYPING_DESCRIPTION,
      default: true,
    }),

    customIndicators: toggle({
      label: t.CLIENT_SETTING_CUSTOM_TYPING,
      description: t.CLIENT_SETTING_CUSTOM_TYPING_DESCRIPTION,
      default: true,
    }),

    sendsTyping: toggle({
      label: t.CLIENT_SETTING_SEND_TYPING,
      description: t.CLIENT_SETTING_SEND_TYPING_DESCRIPTION,
      default: true,
    }),
  },
});
