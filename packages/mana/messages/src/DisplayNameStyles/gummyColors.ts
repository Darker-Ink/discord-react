import chroma from 'chroma-js';

/** How the four colors of the Gummy effect differ from the hue they're made of. */
const SHADES = [
  { hueShift: -18, saturation: 0.54, lightness: 0.72 },
  { hueShift: -5, saturation: 0.66, lightness: 0.6 },
  { hueShift: 9, saturation: 0.56, lightness: 0.68 },
  { hueShift: 22, saturation: 0.6, lightness: 0.63 },
];

const wrapHue = (hue: number) => ((hue % 360) + 360) % 360;

const getHue = (color: number) => {
  const hue = chroma(color).get('hsl.h');

  return Number.isNaN(hue) ? 0 : hue;
};

export const gummyHueToColor = (hue: number) => chroma.hsl(wrapHue(hue), 0.78, 0.72).num();

/** The hue that a palette was made of. */
export const getGummyHue = ([first]: readonly number[]) => {
  return first === undefined ? 0 : wrapHue(getHue(first) - SHADES[0]!.hueShift);
};

export const getGummyPalette = (hue: number) => {
  return SHADES.map(({ hueShift, saturation, lightness }) => {
    return chroma.hsl(wrapHue(hue + hueShift), saturation, lightness).num();
  });
};
