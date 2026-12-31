/** Same shape as Discord's `CustomUserThemeSettings`. */
export interface CustomThemeSettings {
  /** One to five hex colors. */
  colors: string[];

  /** Discord never fills this in. */
  gradientColorStops: number[];

  gradientAngle: number;

  /** Color intensity, 0 to 100. */
  baseMix: number;
}

/** Same shape as Discord's `ClientThemeSettings`, so it can sync later. Empty for a base theme. */
export interface ClientThemeSettings {
  backgroundGradientPresetId?: number;
  customUserThemeSettings?: CustomThemeSettings;
}

export interface SavedCustomTheme extends CustomThemeSettings {
  theme: 'light' | 'darker';
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

const isColor = (value: unknown) => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value);

const isBetween = (value: unknown, min: number, max: number) =>
  typeof value === 'number' && value >= min && value <= max;

const isCustomThemeSettings = (value: unknown): value is CustomThemeSettings =>
  isObject(value) &&
  Array.isArray(value.colors) &&
  isBetween(value.colors.length, 1, 5) &&
  value.colors.every(isColor) &&
  Array.isArray(value.gradientColorStops) &&
  isBetween(value.gradientAngle, 0, 360) &&
  isBetween(value.baseMix, 0, 100);

export const isClientThemeSettings = (value: unknown): value is ClientThemeSettings =>
  isObject(value) &&
  (value.backgroundGradientPresetId === undefined || Number.isInteger(value.backgroundGradientPresetId)) &&
  (value.customUserThemeSettings === undefined || isCustomThemeSettings(value.customUserThemeSettings));

export const isSavedCustomTheme = (value: unknown): value is SavedCustomTheme | null =>
  value === null ||
  (isCustomThemeSettings(value) && 'theme' in value && (value.theme === 'light' || value.theme === 'darker'));
