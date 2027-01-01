import { appearance, type ClientThemeSettings, type SavedCustomTheme } from '@discord/settings';
import { getColorTheme, isThemeLight, type ClientTheme, type ColorTheme, type Theme } from 'discord-mana';
import { rememberDarkTheme } from './deviceTheme';
import { saveTheme } from './syncTheme';

export const DEFAULT_COLOR = '#5865f2';
export const DEFAULT_INTENSITY = 74;

/** Custom themes only have Light and Dark, so Ash and Onyx become Dark. */
export const toCustomThemeBase = (theme: Theme) => (isThemeLight(theme) ? 'light' : 'darker');

/** Null for a base theme. */
export const resolveClientTheme = (theme: Theme, settings: ClientThemeSettings): ClientTheme | null => {
  const { backgroundGradientPresetId, customUserThemeSettings } = settings;

  if (customUserThemeSettings) {
    return { ...customUserThemeSettings, theme: toCustomThemeBase(theme) };
  }

  return getColorTheme(backgroundGradientPresetId) ?? null;
};

export const applyBaseTheme = (theme: Theme) => {
  appearance.reset('followedDevice');
  appearance.reset('clientTheme');
  appearance.set('theme', theme);
  rememberDarkTheme(theme);
  saveTheme();
};

export const applyColorTheme = ({ id, theme }: ColorTheme) => {
  appearance.reset('followedDevice');
  appearance.set('clientTheme', { backgroundGradientPresetId: id });
  appearance.set('theme', theme);
  saveTheme();
};

export const applyCustomTheme = (customTheme: SavedCustomTheme) => {
  const { theme, ...customUserThemeSettings } = customTheme;

  appearance.reset('followedDevice');
  appearance.set('clientTheme', { customUserThemeSettings });
  appearance.set('theme', theme);
  appearance.set('lastCustomTheme', customTheme);
  saveTheme();
};

/** What the editor starts with: the current custom theme, then the last one, then a default. */
export const getEditableTheme = (): SavedCustomTheme => {
  const { customUserThemeSettings } = appearance.get('clientTheme');
  const theme = toCustomThemeBase(appearance.get('theme'));

  if (customUserThemeSettings) {
    return { ...customUserThemeSettings, theme };
  }

  return (
    appearance.get('lastCustomTheme') ?? {
      theme,
      colors: [DEFAULT_COLOR],
      gradientColorStops: [],
      gradientAngle: 0,
      baseMix: DEFAULT_INTENSITY,
    }
  );
};
