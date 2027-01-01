import { t } from '@discord-react/intl';
import { defineSettings } from '@settings/defineSettings';
import { toggle } from '@settings/definitions';

/** What only this client has. The theme itself is in `appearance`. */
export const themes = defineSettings({
  id: 'themes',
  title: t.THEME,
  settings: {
    localColorThemes: toggle({
      label: t.CLIENT_SETTING_COLOR_THEMES,
      description: t.CLIENT_SETTING_COLOR_THEMES_DESCRIPTION,
      default: false,
    }),
  },
});
