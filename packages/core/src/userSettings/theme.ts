import { PreloadedUserSettings_Theme as ThemeProto } from 'discord-protos/dist/discord_protos/discord_users/v1/PreloadedUserSettings';
import type { UserSettings } from './messages';

const THEMES = {
  light: ThemeProto.LIGHT,
  dark: ThemeProto.DARK,
  darker: ThemeProto.DARKER,
  midnight: ThemeProto.MIDNIGHT,
};

export interface AccountTheme {
  theme: keyof typeof THEMES;

  /** The number of one of Discord's color themes. */
  presetId?: number;

  custom?: {
    colors: string[];
    gradientColorStops: number[];
    gradientAngle: number;
    baseMix: number;
  };
}

/** Null when the account never picked a theme. */
export const getAccountTheme = (settings: UserSettings | null): AccountTheme | null => {
  const appearance = settings?.appearance;
  const names = Object.keys(THEMES) as AccountTheme['theme'][];
  const theme = names.find((name) => THEMES[name] === appearance?.theme);

  if (!theme) {
    return null;
  }

  const { backgroundGradientPresetId: preset, customUserThemeSettings: custom } = appearance?.clientThemeSettings ?? {};

  return { theme, presetId: preset?.value, custom };
};

/** Puts another theme in the appearance section. */
export const setAccountTheme = (
  appearance: NonNullable<UserSettings['appearance']>,
  { theme, presetId, custom }: AccountTheme,
) => {
  appearance.theme = THEMES[theme];

  appearance.clientThemeSettings = {
    backgroundGradientPresetId: presetId === undefined ? undefined : { value: presetId },
    customUserThemeSettings: custom,
  };
};
