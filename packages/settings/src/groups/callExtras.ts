import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { toggle } from '@settings/definitions';

/** What only this client has. Discord's own settings for calls are in `calls`. */
export const callExtras = defineSettings({
  id: 'callExtras',
  title: t.CLIENT_SETTINGS_CALLS,
  settings: {
    flyingEmojis: toggle({
      label: t.CLIENT_SETTING_FLYING_EMOJIS,
      description: t.CLIENT_SETTING_FLYING_EMOJIS_DESCRIPTION,
      default: true,
    }),
  },
});
