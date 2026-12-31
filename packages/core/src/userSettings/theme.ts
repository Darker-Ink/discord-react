import {
  PreloadedUserSettings_AppearanceSettings as AppearanceSettings,
  PreloadedUserSettings_ClientThemeSettings as ClientThemeProto,
  PreloadedUserSettings_Theme as ThemeProto,
} from 'discord-protos/dist/discord_protos/discord_users/v1/PreloadedUserSettings';
import type { UserSettings } from '.';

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

/** The appearance section with another theme in it. */
export const withAccountTheme = (settings: UserSettings | null, { theme, presetId, custom }: AccountTheme) => ({
  ...(settings?.appearance ?? AppearanceSettings.create()),
  theme: THEMES[theme],

  clientThemeSettings: ClientThemeProto.create({
    backgroundGradientPresetId: presetId === undefined ? undefined : { value: presetId },
    customUserThemeSettings: custom,
  }),
});
