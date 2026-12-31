import chroma from 'chroma-js';
import { RAW_COLORS, ThemeTypes, type Theme } from '@discord-mana/tokens';
import { getColorThemeGradient, type ColorTheme } from './colorThemes';
import { byLuminance, darkBase, getColorPairTint, getTintVariables, lightBase } from './themeTint';

/** A theme someone made themselves. */
export interface CustomTheme {
  theme: Theme;
  /** One to five hex colors, spread evenly over the gradient. */
  colors: readonly string[];
  gradientAngle: number;
  /** The color intensity, from 0 to 100. */
  baseMix: number;
}

export type ClientTheme = ColorTheme | CustomTheme;

/** Discord rounds these, which is just enough to see in the colors that come out. */
const round = (value: number) => Math.round(100 * value) / 100;

const isCustom = (clientTheme: ClientTheme): clientTheme is CustomTheme => 'baseMix' in clientTheme;

const isLight = ({ theme }: ClientTheme) => theme === ThemeTypes.LIGHT;

export const getClientThemeClassName = (clientTheme: ClientTheme) =>
  isCustom(clientTheme) ? 'custom-theme-background custom-client-theme' : 'custom-theme-background';

export const getCustomThemeGradient = ({ colors, gradientAngle }: Pick<CustomTheme, 'colors' | 'gradientAngle'>) => {
  const stops = colors.length === 1 ? [colors[0], colors[0]] : colors;

  return `linear-gradient(${gradientAngle}deg, ${stops.join(', ')})`;
};

/**
 * How much black (or white, in a light theme) covers the gradient behind each surface, so that text on it stays
 * readable.
 */
const DARK_SHADES = {
  lowest: 0.9,
  lower: 0.85,
  low: 0.8,
  high: 0.75,
  higher: 0.7,
  highest: 0.65,
  chat: 0.8,
  'app-frame': 0.7,
};

const LIGHT_SHADES: typeof DARK_SHADES = {
  lowest: 0.85,
  lower: 0.8,
  low: 0.75,
  high: 0.7,
  higher: 0.65,
  highest: 0.95,
  chat: 0.85,
  'app-frame': 0.65,
};

/** A custom theme has lighter shades the more intense it is. These are the surfaces with a range of their own. */
const CUSTOM_LIGHT_RANGES: Partial<Record<string, { most: number; least: number }>> = {
  higher: { most: 0.65, least: 0.5 },
  'app-frame': { most: 0.65, least: 0.5 },
  chat: { most: 0.95, least: 0.6 },
  highest: { most: 1, least: 0.8 },
};

const getShade = (clientTheme: ClientTheme, surface: keyof typeof DARK_SHADES) => {
  const shade = (isLight(clientTheme) ? LIGHT_SHADES : DARK_SHADES)[surface];

  if (!isCustom(clientTheme)) return shade;

  const { most, least } = (isLight(clientTheme) && CUSTOM_LIGHT_RANGES[surface]) || { most: shade, least: 0.6 };
  const calmness = round((30 + 0.7 * (100 - clientTheme.baseMix)) / 100);

  return most * (least + (1 - least) * calmness);
};

const getSurfaceVariables = (clientTheme: ClientTheme) => {
  const shadeColor = isLight(clientTheme) ? '255 255 255' : '0 0 0';
  const surfaces = Object.keys(DARK_SHADES) as (keyof typeof DARK_SHADES)[];

  return Object.fromEntries(
    surfaces.map((surface) => {
      const shade = `rgb(${shadeColor} / ${getShade(clientTheme, surface).toFixed(4)})`;

      return [
        `--background-gradient-${surface}`,
        `linear-gradient(${shade}, ${shade}) fixed 0 0 / cover, var(--custom-theme-background) fixed 0 0 / cover`,
      ];
    }),
  );
};

const getCustomThemeTint = ({ theme, colors, baseMix }: CustomTheme) => {
  const byDarkness = byLuminance(colors.map((color) => chroma(color)));
  const darkest = byDarkness[0];
  const lightest = byDarkness[byDarkness.length - 1];
  const calmness = 100 - baseMix;
  const light = theme === ThemeTypes.LIGHT;

  return {
    ...getTintVariables({
      dark: { base: darkBase(darkest), text: darkest.set('hsl.l', round(1 - calmness / 1000)) },
      light: { base: lightBase(lightest), text: lightest.set('hsl.l', round(calmness / 2000)) },
      baseAmount: light ? 30 - 0.2 * baseMix : 60 + 0.4 * calmness,
      textAmount: light ? 40 : 30,
    }),
    '--custom-theme-border-color-amount': '5%',
  };
};

const getColorThemeTint = ({ colors }: ColorTheme) =>
  getColorPairTint({
    primaryColor: RAW_COLORS[colors[0].token],
    secondaryColor: RAW_COLORS[colors[colors.length - 1].token],
  });

/** The CSS variables that put a color theme or custom theme on the element with its class. */
export const getClientThemeVariables = (clientTheme: ClientTheme): Record<string, string> => ({
  '--custom-theme-background': isCustom(clientTheme)
    ? getCustomThemeGradient(clientTheme)
    : getColorThemeGradient(clientTheme),
  ...(isCustom(clientTheme) ? getCustomThemeTint(clientTheme) : getColorThemeTint(clientTheme)),
  ...getSurfaceVariables(clientTheme),
});
