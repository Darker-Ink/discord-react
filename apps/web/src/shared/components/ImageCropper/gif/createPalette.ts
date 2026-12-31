/** Colors are grouped by the first five bits of red, green and blue, which is close enough for a palette of 255. */
const toKey = (red: number, green: number, blue: number) => ((red >> 3) << 10) | ((green >> 3) << 5) | (blue >> 3);

const KEY_COUNT = 1 << 15;
const MAX_COLORS = 255;

/** Pixels more see-through than this disappear, since a GIF can't blend. */
const MIN_ALPHA = 128;

export const TRANSPARENT_INDEX = 255;

interface ColorGroup {
  key: number;
  count: number;
}

const getChannel = (key: number, channel: number) => (key >> (10 - channel * 5)) & 31;

const getSpread = (box: ColorGroup[], channel: number) => {
  let min = 31;
  let max = 0;

  for (const { key } of box) {
    const value = getChannel(key, channel);

    min = Math.min(min, value);
    max = Math.max(max, value);
  }

  return max - min;
};

/** The channel that differs the most, and how much splitting the box there would help. */
const measure = (box: ColorGroup[]) => {
  const spreads = [0, 1, 2].map((channel) => getSpread(box, channel));
  const spread = Math.max(...spreads);
  const count = box.reduce((total, group) => total + group.count, 0);

  return { box, channel: spreads.indexOf(spread), score: spread * Math.sqrt(count) };
};

const split = (box: ColorGroup[], channel: number) => {
  const sorted = box.toSorted((a, b) => getChannel(a.key, channel) - getChannel(b.key, channel));
  const half = sorted.reduce((total, { count }) => total + count, 0) / 2;

  let seen = 0;
  const middle = sorted.findIndex(({ count }) => (seen += count) >= half);
  const cut = Math.min(Math.max(middle, 1), sorted.length - 1);

  return [sorted.slice(0, cut), sorted.slice(cut)];
};

export interface IndexedFrame {
  /** Red, green and blue of 256 colors. */
  palette: Uint8Array;

  /** The color of each pixel. */
  pixels: Uint8Array;
}

/** Finds the best 255 colors for a frame, by splitting the box of all its colors over and over. */
export const createPalette = (rgba: Uint8ClampedArray): IndexedFrame => {
  const counts = new Uint32Array(KEY_COUNT);
  const sums = new Float64Array(KEY_COUNT * 3);

  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i + 3] >= MIN_ALPHA) {
      const key = toKey(rgba[i], rgba[i + 1], rgba[i + 2]);

      counts[key]++;
      sums[key * 3] += rgba[i];
      sums[key * 3 + 1] += rgba[i + 1];
      sums[key * 3 + 2] += rgba[i + 2];
    }
  }

  const groups: ColorGroup[] = [];

  counts.forEach((count, key) => {
    if (count > 0) {
      groups.push({ key, count });
    }
  });

  const boxes = groups.length > 0 ? [measure(groups)] : [];

  while (boxes.length > 0 && boxes.length < MAX_COLORS) {
    boxes.sort((a, b) => a.score - b.score);

    const { box, channel, score } = boxes.at(-1)!;

    if (score === 0) {
      break;
    }

    boxes.pop();
    boxes.push(...split(box, channel).map(measure));
  }

  const palette = new Uint8Array(256 * 3);
  const indexes = new Uint8Array(KEY_COUNT);

  boxes.forEach(({ box }, index) => {
    const total = box.reduce((sum, { count }) => sum + count, 0);

    for (const { key } of box) {
      indexes[key] = index;
    }

    for (const channel of [0, 1, 2]) {
      const sum = box.reduce((value, { key }) => value + sums[key * 3 + channel], 0);

      palette[index * 3 + channel] = Math.round(sum / total);
    }
  });

  const pixels = new Uint8Array(rgba.length / 4);

  for (let pixel = 0; pixel < pixels.length; pixel++) {
    const i = pixel * 4;

    pixels[pixel] = rgba[i + 3] >= MIN_ALPHA ? indexes[toKey(rgba[i], rgba[i + 1], rgba[i + 2])] : TRANSPARENT_INDEX;
  }

  return { palette, pixels };
};
