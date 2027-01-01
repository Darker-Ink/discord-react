import { hex2int, int2hsl } from 'discord-mana';

const COUNT = 3;
const TURN = 360 / (COUNT + 1);

const toHex = (hue: number, saturation: number, lightness: number) => {
  const reach = saturation * Math.min(lightness, 1 - lightness);

  const channels = [0, 8, 4].map((offset) => {
    const position = (offset + hue / 30) % 12;
    const value = lightness - reach * Math.max(Math.min(position - 3, 9 - position, 1), -1);

    return Math.round(255 * value)
      .toString(16)
      .padStart(2, '0');
  });

  return `#${channels.join('')}`;
};

/** Colors that go well with one, from around the color wheel. They aren't too gray, light or dark. */
export const suggestColors = (color: string) => {
  const { h, s, l } = int2hsl(hex2int(color));
  const saturation = s < 0.3 ? s + 0.3 : s;
  let lightness = l;

  if (lightness > 0.8) {
    lightness -= 0.4;
  } else if (lightness < 0.2) {
    lightness += 0.15;
  }

  return Array.from({ length: COUNT }, (_, index) => {
    return toHex((h - TURN * (index + 1) + 360) % 360, Math.min(saturation, 1), lightness);
  });
};
