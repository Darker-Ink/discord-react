import { t } from '@discord-react/intl';
import {
  isClientThemeSettings,
  isSavedCustomTheme,
  type ClientThemeSettings,
  type SavedCustomTheme,
} from '@settings/clientTheme';
import { defineSettings } from '@settings/defineSettings';
import { data, select, toggle } from '@settings/definitions';

// The values are the ones discord-mana's AppRoot takes.
export const appearance = defineSettings({
  id: 'appearance',
  title: t.APPEARANCE,
  hasOwnPage: true,
  settings: {
    theme: select({
      label: t.THEME,
      hidden: true,
      default: 'darker',
      options: [
        { value: 'light', label: t.THEME_LIGHT },
        { value: 'dark', label: t.THEME_ASH },
        { value: 'darker', label: t.THEME_DARK },
        { value: 'midnight', label: t.THEME_ONYX },
      ],
    }),

    clientTheme: data<ClientThemeSettings>({
      default: {},
      isValid: isClientThemeSettings,
    }),

    lastCustomTheme: data<SavedCustomTheme | null>({
      default: null,
      isValid: isSavedCustomTheme,
    }),

    lastLocale: data<string>({
      default: '',
      isValid: (value) => typeof value === 'string',
    }),

    syncTheme: toggle({
      label: t.USER_SETTINGS_DISPLAY_SYNC_THEME,
      default: true,
    }),
  },
});
