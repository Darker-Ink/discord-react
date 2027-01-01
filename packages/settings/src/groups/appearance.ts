import { t } from '@discord-react/intl';
import {
  isClientThemeSettings,
  isSavedCustomTheme,
  type ClientThemeSettings,
  type SavedCustomTheme,
} from '@settings/clientTheme';
import { defineSettings } from '@settings/defineSettings';
import { data, select, slider, toggle } from '@settings/definitions';

// The values are the ones discord-mana's AppRoot takes, except saturation, which it wants from 0 to 1.
export const appearance = defineSettings({
  id: 'appearance',
  title: t.APPEARANCE,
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

    localColorThemes: toggle({
      label: t.CLIENT_SETTING_COLOR_THEMES,
      description: t.CLIENT_SETTING_COLOR_THEMES_DESCRIPTION,
      default: false,
    }),

    density: select({
      label: t.USER_SETTINGS_APPEARANCE_SPACING_TITLE,
      description: t.USER_SETTINGS_APPEARANCE_SPACING_DESCRIPTION,
      default: 'default',
      options: [
        { value: 'compact', label: t.USER_SETTINGS_APPEARANCE_CHANNEL_LIST_LAYOUT_COMPACT },
        { value: 'default', label: t.DEFAULT },
        { value: 'cozy', label: t.USER_SETTINGS_APPEARANCE_CHANNEL_LIST_LAYOUT_SPACIOUS },
      ],
    }),

    saturation: slider({
      label: t.ACCESSIBILITY_SETTINGS_SATURATION_TITLE,
      description: t.ACCESSIBILITY_SETTINGS_SATURATION_SUBTITLE,
      default: 100,
      min: 0,
      max: 100,
      step: 1,
      unit: '%',
    }),

    reducedMotion: select({
      label: t.ACCESSIBILITY_PREFERS_REDUCED_MOTION,
      default: 'auto',
      options: [
        { value: 'auto', label: t.ACCESSIBILITY_PREFERS_REDUCED_MOTION_AUTO_LABEL },
        { value: 'reduce', label: t.CONJURE_SETTINGS_SUMMARY_ON },
        { value: 'no-preference', label: t.CONJURE_SETTINGS_SUMMARY_OFF },
      ],
    }),
  },
});
