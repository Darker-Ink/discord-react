import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { flag } from '@settings/definitions';

/** Only for this device, like in Discord. */
export const chatBox = defineSettings({
  id: 'chatBox',
  title: t.USER_SETTINGS_DISPLAY_CHAT_BOX,
  hasOwnPage: true,
  settings: {
    hasSendButton: flag(false),
  },
});
