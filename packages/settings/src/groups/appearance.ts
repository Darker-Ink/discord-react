import { t } from '@discord/i18n';
import {
  isClientThemeSettings,
  isSavedCustomTheme,
  type ClientThemeSettings,
  type SavedCustomTheme,
} from '@settings/clientTheme';
import { defineSettings } from '@settings/defineSettings';
import { data, flag, select, toggle } from '@settings/definitions';
import {
  DEFAULT_DEVICE_THEMES,
  isDeviceThemes,
  isFollowedDevice,
  type DeviceThemes,
  type FollowedDevice,
} from '@settings/deviceTheme';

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

    /** Set while the theme goes with the light or dark mode of the device. */
    followedDevice: data<FollowedDevice | null>({
      default: null,
      isValid: isFollowedDevice,
    }),

    deviceThemes: data<DeviceThemes>({
      default: DEFAULT_DEVICE_THEMES,
      isValid: isDeviceThemes,
    }),

    /** Other people's profiles show in the user's theme. */
    syncProfileThemes: flag(false),

    /** In the server list, as Discord names it. */
    appIcon: data<string>({
      default: 'AppIcon',
      isValid: (value) => typeof value === 'string',
    }),
  },
});
