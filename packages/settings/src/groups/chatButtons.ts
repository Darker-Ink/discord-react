import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { toggle } from '@settings/definitions';

/** What only this client has. Discord's own settings for the input are in `chatBox`. */
export const chatButtons = defineSettings({
  id: 'chatButtons',
  title: t.USER_SETTINGS_DISPLAY_CHAT_BOX,
  settings: {
    gift: toggle({ label: t.CLIENT_SETTING_GIFT_BUTTON, default: true }),
    gif: toggle({ label: t.CLIENT_SETTING_GIF_BUTTON, default: true }),
    sticker: toggle({ label: t.CLIENT_SETTING_STICKER_BUTTON, default: true }),
    emoji: toggle({ label: t.CLIENT_SETTING_EMOJI_BUTTON, default: true }),
    apps: toggle({ label: t.CLIENT_SETTING_APPS_BUTTON, default: true }),
  },
});
