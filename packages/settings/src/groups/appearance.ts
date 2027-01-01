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
  title: 'Appearance',
  settings: {
    theme: select({
      label: 'Theme',
      hidden: true,
      default: 'darker',
      options: [
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Ash' },
        { value: 'darker', label: 'Dark' },
        { value: 'midnight', label: 'Onyx' },
      ],
    }),

    clientTheme: data<ClientThemeSettings>({
      label: 'Color theme',
      default: {},
      isValid: isClientThemeSettings,
    }),

    lastCustomTheme: data<SavedCustomTheme | null>({
      label: 'Last custom theme',
      default: null,
      isValid: isSavedCustomTheme,
    }),

    lastLocale: data<string>({
      label: 'Last language',
      default: '',
      isValid: (value) => typeof value === 'string',
    }),

    syncTheme: toggle({
      label: 'Sync theme',
      description: 'Use the theme of your account, and save it there when you change it.',
      default: true,
    }),

    localColorThemes: toggle({
      label: 'Color themes without Nitro',
      description: 'They stay on this device. With Nitro you have them everywhere, also with this off.',
      default: false,
    }),

    density: select({
      label: 'Density',
      description: 'How much space there is between things in lists and menus.',
      default: 'default',
      options: [
        { value: 'compact', label: 'Compact' },
        { value: 'default', label: 'Default' },
        { value: 'cozy', label: 'Spacious' },
      ],
    }),

    saturation: slider({
      label: 'Saturation',
      description: 'Turn it down for calmer colors.',
      default: 100,
      min: 0,
      max: 100,
      step: 1,
      unit: '%',
    }),

    reducedMotion: select({
      label: 'Reduced motion',
      description: 'Show fewer and shorter animations.',
      default: 'auto',
      options: [
        { value: 'auto', label: 'Same as my computer' },
        { value: 'reduce', label: 'On' },
        { value: 'no-preference', label: 'Off' },
      ],
    }),
  },
});
