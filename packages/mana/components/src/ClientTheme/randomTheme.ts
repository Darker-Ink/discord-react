import chroma from 'chroma-js';
import type { CustomTheme } from './clientTheme';

// The colors, angles and intensities Discord picks from.
const COLORS = [
  '#94E0CF',
  '#9AF0B1',
  '#9A90FF',
  '#9A53FF',
  '#FDA6E4',
  '#FFE6C0',
  '#EFB4AA',
  '#56B69F',
  '#29C566',
  '#5348CA',
  '#6D24D4',
  '#CA48C8',
  '#F0AE29',
  '#DF4232',
];

const ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];
const INTENSITIES = [20, 40, 60, 80];

const pick = <Item>(items: readonly Item[]) => items[Math.floor(Math.random() * items.length)];

export const turnHue = (color: string, degrees: number) => {
  const hue = chroma(color).get('hsl.h');

  return Number.isNaN(hue)
    ? color
    : chroma(color)
        .set('hsl.h', (hue + degrees + 360) % 360)
        .hex();
};

/** Ways to find colors that go with another one. */
const HARMONIES: ((color: string) => string[])[] = [
  // Analogous
  (color) => [turnHue(color, -30), color, turnHue(color, 30)],
  // Complementary, with the mix of both in the middle
  (color) => [color, chroma.mix(color, turnHue(color, 180), 0.5).hex(), turnHue(color, 180)],
  // Split complementary
  (color) => [color, turnHue(color, 150), turnHue(color, 210)],
  // Triadic
  (color) => [color, turnHue(color, 120), turnHue(color, 240)],
];

const pickTwoColors = () => {
  const first = pick(COLORS);

  return [first, pick(COLORS.filter((color) => color !== first))];
};

/** Colors for a custom theme that go well together. One in five is two unrelated colors. */
export const createRandomTheme = () =>
  ({
    colors: Math.random() < 0.2 ? pickTwoColors() : pick(HARMONIES)(pick(COLORS)),
    gradientAngle: pick(ANGLES),
    baseMix: pick(INTENSITIES),
  }) satisfies Omit<CustomTheme, 'theme'>;
