import chroma from 'chroma-js';

type Color = chroma.Color;

const withLightness = (color: Color, lightness: number) => color.set('hsl.s', 1).set('hsl.l', lightness);

const channels = (color: Color) => {
  const [hue, saturation, lightness] = color.hsl();

  return `${Number.isNaN(hue) ? 0 : hue} ${100 * saturation}% ${100 * lightness}%`;
};

export interface TintColors {
  /** Mixed into backgrounds and borders. */
  base: Color;
  /** Mixed into text and icons. */
  text: Color;
}

export const darkBase = (color: Color) => withLightness(color, 0.05);
export const lightBase = (color: Color) => withLightness(color, 0.9);

export const byLuminance = (colors: readonly Color[]) =>
  [...colors].sort((first, second) => first.luminance() - second.luminance());

/** The variables that tokens/src/themes/custom.css uses. */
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

/** For themed profiles, and for the first and last color of a color theme. */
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
  // Black has no hue. Pure red gets the same treatment in Discord.
  const darker = darkestHue === 0 || Number.isNaN(darkestHue) ? lightest : darkest;

  return getTintVariables({
    dark: { base: darkBase(darker), text: withLightness(lightest, isBlueOrPurple(lightest) ? 0.8 : 0.95) },
    light: { base: lightBase(lightest), text: withLightness(darker, isBlueOrPurple(darker) ? 0.25 : 0.15) },
    baseAmount: baseMixAmount,
    textAmount: textMixAmount,
  });
};
