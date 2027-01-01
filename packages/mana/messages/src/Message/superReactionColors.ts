import chroma from 'chroma-js';

export interface SuperReactionColors {
  /** For the count. */
  text: string;

  /** For the pill, see-through by `opacity`. */
  background: string;

  opacity: number;
}

type ThemeColors = { surface: string; mix: 1 | -1; mixedContrast: number; opacity: number; grayOpacity: number };

const THEMES: Record<'light' | 'dark', ThemeColors> = {
  light: { surface: '#ffffff', mix: 1, mixedContrast: 3, opacity: 0.1, grayOpacity: 0.35 },
  dark: { surface: '#36393e', mix: -1, mixedContrast: 5, opacity: 0.2, grayOpacity: 0.5 },
};

const TEXT_CONTRAST = 7;

/** Below this a color counts as gray. */
const GRAY_SATURATION = 0.1;

const getVividness = (color: string) => {
  const [, saturation, value] = chroma(color).hsv();

  return saturation + value;
};

const getMostVivid = (colors: string[]) => colors.reduce((a, b) => (getVividness(b) > getVividness(a) ? b : a));

/** Makes it a lot lighter or darker, but never white or black. */
const mix = (color: chroma.Color, direction: 1 | -1) => {
  const lightness = color.get('hsl.l') + 0.6 * direction;

  return color.set('hsl.l', lightness > 1 ? 0.9 : lightness < 0 ? 0.1 : lightness);
};

/** Moves the lightness away from the surface in small steps until the contrast is enough. */
const withContrast = (color: chroma.Color, surface: string, contrast: number) => {
  const step = chroma(surface).luminance() <= 0.5 ? 0.05 : -0.05;
  let result = color;

  for (let attempt = 0; attempt < 10 && chroma.contrast(result, surface) < contrast; attempt++) {
    const lightness = result.get('hsl.l');

    if (step > 0 ? lightness >= 0.95 : lightness <= 0.05) break;
    result = result.set('hsl.l', lightness + step);
  }

  return result;
};

/** The colors of a super reaction's pill, from the ones of its emoji (`burst_colors`). */
export const getSuperReactionColors = (colors: string[], theme: 'light' | 'dark'): SuperReactionColors | null => {
  if (colors.length === 0) return null;

  const { surface, mix: direction, mixedContrast, opacity, grayOpacity } = THEMES[theme];
  const color = chroma(getMostVivid(colors.slice(0, 3)));

  return {
    text: withContrast(color, surface, TEXT_CONTRAST).hex(),
    background: withContrast(mix(color, direction), surface, mixedContrast).hex(),
    opacity: color.get('hsl.s') < GRAY_SATURATION ? grayOpacity : opacity,
  };
};

/** A color that text on it, or under it, can be read with: as far from the surface as needed. */
export const getReadableColor = (color: string, surface: string, contrast: number, saturation = 1) => {
  const base = chroma(color);

  return withContrast(base.set('hsl.s', base.get('hsl.s') * saturation), surface, contrast).hex();
};
