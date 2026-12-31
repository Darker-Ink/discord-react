import { appearance, type ClientThemeSettings, type SavedCustomTheme } from '@discord-react/settings';
import { getColorTheme, isThemeLight, type ClientTheme, type ColorTheme, type Theme } from 'discord-mana';

export const DEFAULT_COLOR = '#5865f2';
export const DEFAULT_INTENSITY = 74;

/** Custom themes only come in Light and Dark, so Ash and Onyx count as Dark. */
export const toCustomThemeBase = (theme: Theme) => (isThemeLight(theme) ? 'light' : 'darker');

/** What the saved settings look like, or null when they're just one of the base themes. */
export const resolveClientTheme = (theme: Theme, settings: ClientThemeSettings): ClientTheme | null => {
  const { backgroundGradientPresetId, customUserThemeSettings } = settings;

  if (customUserThemeSettings) {
    return { ...customUserThemeSettings, theme: toCustomThemeBase(theme) };
  }

  return getColorTheme(backgroundGradientPresetId) ?? null;
};

export const applyBaseTheme = (theme: Theme) => {
  appearance.reset('clientTheme');
  appearance.set('theme', theme);
};

export const applyColorTheme = ({ id, theme }: ColorTheme) => {
  appearance.set('clientTheme', { backgroundGradientPresetId: id });
  appearance.set('theme', theme);
};

export const applyCustomTheme = (customTheme: SavedCustomTheme) => {
  const { theme, ...customUserThemeSettings } = customTheme;

  appearance.set('clientTheme', { customUserThemeSettings });
  appearance.set('theme', theme);
  appearance.set('lastCustomTheme', customTheme);
};

/** The custom theme in use or else the last one, for the editor to start from. */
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
