import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { toggle } from '@settings/definitions';
import { desktopPlatform } from '@settings/desktopPlatform';

/** Only in the Electron app. */
export const desktopWindow = defineSettings({
  id: 'desktopWindow',
  title: t.CLIENT_SETTINGS_WINDOW,
  settings: {
    isOnTop: toggle({
      label: t.CLIENT_SETTING_ALWAYS_ON_TOP,
      description: t.CLIENT_SETTING_ALWAYS_ON_TOP_DESCRIPTION,
      hidden: desktopPlatform === undefined,
      default: false,
    }),
  },
});
