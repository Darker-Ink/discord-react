import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { toggle } from '@settings/definitions';

/** Whose logo and name the client shows. */
export const branding = defineSettings({
  id: 'branding',
  title: t.CLIENT_SETTINGS_BRANDING,
  settings: {
    isDiscord: toggle({
      label: t.CLIENT_SETTING_DISCORD_BRANDING,
      description: t.CLIENT_SETTING_DISCORD_BRANDING_DESCRIPTION,
      default: false,
    }),
  },
});
