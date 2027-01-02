/** The colors of Discord's gradients are far enough from gray, black and white. */
const limitSaturation = (value: number) => (value < 30 ? value + 30 : value);

const limitLightness = (value: number) => {
  if (value > 80) {
    return value - 40;
  }

  return value < 20 ? value + 15 : value;
};

const TURN = 90;

const getHue = (red: number, green: number, blue: number, max: number, range: number) => {
  if (range === 0) {
    return 0;
  }

  if (max === red) {
    return ((green - blue) / range) % 6;
  }

  return max === green ? (blue - red) / range + 2 : (red - green) / range + 4;
};

/** The color a quarter around the color wheel from a `#rrggbb` one, which goes with it. */
export const getOtherColor = (color: string) => {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const max = Math.max(red, green, blue);
  const range = max - Math.min(red, green, blue);
  const lightness = max - range / 2;
  const saturation = range === 0 ? 0 : range / (1 - Math.abs(2 * lightness - 1));
  const hue = Math.round(60 * getHue(red, green, blue, max, range)) - TURN;

  return `hsl(${hue} ${limitSaturation(saturation * 100)}% ${limitLightness(lightness * 100)}%)`;
};
