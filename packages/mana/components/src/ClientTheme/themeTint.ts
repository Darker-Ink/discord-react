import chroma from 'chroma-js';

type Color = chroma.Color;

/** A gray has no hue to strengthen, so it stays gray. */
const withLightness = (color: Color, lightness: number) => {
  const hasHue = !Number.isNaN(color.get('hsl.h'));

  return color.set('hsl.s', hasHue ? 1 : 0).set('hsl.l', lightness);
};

const channels = (color: Color) => {
  const [hue, saturation, lightness] = color.hsl();

  return `${Number.isNaN(hue) ? 0 : hue} ${100 * saturation}% ${100 * lightness}%`;
};

export interface TintColors {
  /** What backgrounds and borders are mixed with. */
  base: Color;
  /** What text and icons are mixed with. */
  text: Color;
}

/** The base color of a dark theme is nearly black, the one of a light theme nearly white. */
export const darkBase = (color: Color) => withLightness(color, 0.05);
export const lightBase = (color: Color) => withLightness(color, 0.9);

export const byLuminance = (colors: readonly Color[]) =>
  [...colors].sort((first, second) => first.luminance() - second.luminance());

/** The CSS variables with the colors a theme mixes into the tokens (see tokens/src/themes/custom.css). */
export const getTintVariables = ({
  dark,
  light,
  baseAmount,
  textAmount,
}: {
  dark: TintColors;
  light: TintColors;
  baseAmount: number;
  textAmount: number;
}) => ({
  '--custom-theme-base-color-amount': `${baseAmount}%`,
  '--custom-theme-text-color-amount': `${textAmount}%`,
  '--custom-theme-base-color-light-hsl': channels(light.base),
  '--custom-theme-base-color-light': light.base.css(),
  '--custom-theme-text-color-light': light.text.css(),
  '--custom-theme-base-color-dark-hsl': channels(dark.base),
  '--custom-theme-base-color-dark': dark.base.css(),
  '--custom-theme-text-color-dark': dark.text.css(),
});

const isBlueOrPurple = (color: Color) => {
  const hue = color.get('hsl.h');

  return hue >= 200 && hue <= 300;
};

/** The tint of a pair of colors: the two of a themed profile, or the ends of a color theme's gradient. */
export const getColorPairTint = ({
  primaryColor,
  secondaryColor,
  baseMixAmount = 50,
  textMixAmount = 38,
}: {
  primaryColor: number | string;
  secondaryColor: number | string;
  baseMixAmount?: number;
  textMixAmount?: number;
}) => {
  const [darkest, lightest] = byLuminance([chroma(primaryColor), chroma(secondaryColor)]);
  const darkestHue = darkest.get('hsl.h');
  // Black and pure red both have no useful hue here.
  const darker = darkestHue === 0 || Number.isNaN(darkestHue) ? lightest : darkest;

  return getTintVariables({
    dark: { base: darkBase(darker), text: withLightness(lightest, isBlueOrPurple(lightest) ? 0.8 : 0.95) },
    light: { base: lightBase(lightest), text: withLightness(darker, isBlueOrPurple(darker) ? 0.25 : 0.15) },
    baseAmount: baseMixAmount,
    textAmount: textMixAmount,
  });
};
