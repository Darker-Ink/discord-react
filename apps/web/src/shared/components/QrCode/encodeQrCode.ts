import { getPenalty, MASKS } from './masks';

/**
 * A QR code encoder for text, with medium error correction (15% may be unreadable). The names follow the standard,
 * ISO/IEC 18004.
 */

/** Of each version (size), starting at 1: how many blocks the data is split in, and the error correction bytes of each. */
const BLOCKS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16];
const ERROR_BYTES = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26];

const FINDER_SIZE = 7;
const TIMING_LINE = 6;

/** "Medium" in the format bits. */
const ERROR_LEVEL_BITS = 0b00;

const getSize = (version: number) => version * 4 + 17;

const range = (length: number) => [...Array(length).keys()];

// Where the small alignment squares are, on both axes.
const getAlignmentPositions = (version: number) => {
  if (version === 1) {
    return [];
  }

  const count = Math.floor(version / 7) + 2;
  const last = getSize(version) - 7;
  const step = Math.ceil((last - TIMING_LINE) / (count - 1) / 2) * 2;

  return [TIMING_LINE, ...range(count - 1).map((index) => last - (count - 2 - index) * step)];
};

/** Multiplies in the field of 256 numbers that the error correction works in. */
const multiply = (a: number, b: number) => {
  let product = 0;

  for (let bit = 7; bit >= 0; bit--) {
    product = (product << 1) ^ ((product >>> 7) * 0x11d);
    product ^= ((b >>> bit) & 1) * a;
  }

  return product;
};

const createDivisor = (degree: number) => {
  const divisor = Array<number>(degree).fill(0);
  let root = 1;

  divisor[degree - 1] = 1;

  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      divisor[j] = multiply(divisor[j], root) ^ (divisor[j + 1] ?? 0);
    }

    root = multiply(root, 2);
  }

  return divisor;
};

const getErrorBytes = (data: number[], divisor: number[]) => {
  const remainder = divisor.map(() => 0);

  for (const byte of data) {
    const factor = byte ^ remainder.shift()!;

    remainder.push(0);
    divisor.forEach((coefficient, index) => (remainder[index] ^= multiply(coefficient, factor)));
  }

  return remainder;
};

/** Rows of modules, where true is dark. */
export type QrModules = boolean[][];

interface Canvas {
  modules: QrModules;

  /** Modules that belong to a pattern, so data can't go there. */
  reserved: QrModules;
}

const createModules = (size: number): QrModules => range(size).map(() => Array(size).fill(false));

const isBitSet = (value: number, bit: number) => ((value >>> bit) & 1) === 1;

/** Without the details a mask is picked before the format and the version are drawn. */
const drawPatterns = (version: number, hasDetails = true): Canvas => {
  const size = getSize(version);
  const modules = createModules(size);
  const reserved = createModules(size);

  const set = (x: number, y: number, isDark: boolean) => {
    if (modules[y]?.[x] !== undefined) {
      modules[y][x] = isDark;
      reserved[y][x] = true;
    }
  };

  /** Squares inside each other. The distance from the center says which ones are dark. */
  const drawSquares = (centerX: number, centerY: number, radius: number, darkDistances: number[]) => {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const distance = Math.max(Math.abs(dx), Math.abs(dy));

        set(centerX + dx, centerY + dy, darkDistances.includes(distance));
      }
    }
  };

  for (const index of range(size)) {
    set(index, TIMING_LINE, index % 2 === 0);
    set(TIMING_LINE, index, index % 2 === 0);
  }

  const near = Math.floor(FINDER_SIZE / 2);
  const far = size - 1 - near;

  drawSquares(near, near, 4, [0, 1, 3]);
  drawSquares(far, near, 4, [0, 1, 3]);
  drawSquares(near, far, 4, [0, 1, 3]);

  const positions = getAlignmentPositions(version);

  const last = positions.at(-1);

  // Three corners have a finder already.
  const isFinder = (x: number, y: number) => {
    return (x === TIMING_LINE && (y === TIMING_LINE || y === last)) || (x === last && y === TIMING_LINE);
  };

  for (const y of positions) {
    for (const x of positions) {
      if (!isFinder(x, y)) {
        drawSquares(x, y, 2, [0, 2]);
      }
    }
  }

  // The format goes next to the finders. Its bits are drawn once the mask is known.
  for (const index of range(9)) {
    if (index !== TIMING_LINE) {
      set(8, index, false);
      set(index, 8, false);
    }
  }

  for (const index of range(8)) {
    set(size - 1 - index, 8, false);
    set(8, size - 1 - index, hasDetails && index === 7);
  }

  if (version >= 7) {
    let remainder = version;

    for (let i = 0; i < 12; i++) {
      remainder = (remainder << 1) ^ ((remainder >>> 11) * 0x1f25);
    }

    const bits = (version << 12) | remainder;

    for (const index of range(18)) {
      const across = size - 11 + (index % 3);
      const along = Math.floor(index / 3);

      const isDark = hasDetails && isBitSet(bits, index);

      set(across, along, isDark);
      set(along, across, isDark);
    }
  }

  return { modules, reserved };
};

const drawFormat = (modules: QrModules, mask: number) => {
  const size = modules.length;
  const format = (ERROR_LEVEL_BITS << 3) | mask;
  let remainder = format;

  for (let i = 0; i < 10; i++) {
    remainder = (remainder << 1) ^ ((remainder >>> 9) * 0x537);
  }

  const bits = ((format << 10) | remainder) ^ 0x5412;

  for (const index of range(15)) {
    const isDark = isBitSet(bits, index);

    // One copy is around the top left finder, skipping the timing lines.
    const line = index < 6 ? index : index + 1;

    if (index < 8) {
      modules[line][8] = isDark;
      modules[8][size - 1 - index] = isDark;
    } else {
      modules[8][index === 8 ? 7 : 14 - index] = isDark;
      modules[size - 15 + index][8] = isDark;
    }
  }

  modules[8][8] = isBitSet(bits, 7);
};

/** The data goes up and down in columns of two, from the right to the left. */
const drawData = ({ modules, reserved }: Canvas, bytes: number[]) => {
  const size = modules.length;
  let bit = 0;

  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === TIMING_LINE) {
      right--;
    }

    const isUpward = ((right + 1) & 2) === 0;

    for (const step of range(size)) {
      const y = isUpward ? size - 1 - step : step;

      for (const x of [right, right - 1]) {
        if (!reserved[y][x] && bit < bytes.length * 8) {
          modules[y][x] = isBitSet(bytes[bit >>> 3], 7 - (bit & 7));
          bit++;
        }
      }
    }
  }
};

/** The same content under one of the masks. */
const applyMask = ({ modules, reserved }: Canvas, mask: number) => {
  const isFlipped = MASKS[mask];

  return modules.map((row, y) => row.map((isDark, x) => isDark !== (!reserved[y][x] && isFlipped(y, x))));
};

const countDataBytes = (version: number) => {
  const { reserved } = drawPatterns(version);
  const freeModules = reserved.flat().filter((isReserved) => !isReserved).length;
  const total = Math.floor(freeModules / 8);

  return { total, data: total - BLOCKS[version - 1] * ERROR_BYTES[version - 1] };
};

const packBits = (text: Uint8Array, version: number, capacity: number) => {
  const bits: number[] = [];

  const append = (value: number, length: number) => {
    for (let bit = length - 1; bit >= 0; bit--) {
      bits.push((value >>> bit) & 1);
    }
  };

  append(0b0100, 4);
  append(text.length, version < 10 ? 8 : 16);
  text.forEach((byte) => append(byte, 8));
  append(0, Math.min(4, capacity * 8 - bits.length));
  append(0, (8 - (bits.length % 8)) % 8);

  for (let isEven = true; bits.length < capacity * 8; isEven = !isEven) {
    append(isEven ? 0xec : 0x11, 8);
  }

  return range(capacity).map((index) => parseInt(bits.slice(index * 8, index * 8 + 8).join(''), 2));
};

/** Splits the data in blocks, adds the error correction to each, and weaves them together. */
const addErrorCorrection = (data: number[], version: number, total: number) => {
  const blockCount = BLOCKS[version - 1];
  const errorLength = ERROR_BYTES[version - 1];
  const shortBlocks = blockCount - (total % blockCount);
  const shortLength = Math.floor(total / blockCount) - errorLength;
  const divisor = createDivisor(errorLength);

  let start = 0;

  const blocks = range(blockCount).map((index) => {
    const end = start + shortLength + (index < shortBlocks ? 0 : 1);
    const block = data.slice(start, end);

    start = end;

    return { block, errors: getErrorBytes(block, divisor) };
  });

  const dataBytes = range(shortLength + 1).flatMap((index) => blocks.flatMap(({ block }) => block[index] ?? []));
  const errorBytes = range(errorLength).flatMap((index) => blocks.map(({ errors }) => errors[index]));

  return [...dataBytes, ...errorBytes];
};

/** Uses the mask that's the easiest to scan. */
export const encodeQrCode = (value: string): QrModules => {
  const text = new TextEncoder().encode(value);

  const version = range(BLOCKS.length)
    .map((index) => index + 1)
    .find((candidate) => countDataBytes(candidate).data >= text.length + (candidate < 10 ? 2 : 3));

  if (!version) {
    throw new Error('Too long for a QR code');
  }

  const { total, data } = countDataBytes(version);
  const content = addErrorCorrection(packBits(text, version, data), version, total);
  const draft = drawPatterns(version, false);
  const canvas = drawPatterns(version);

  drawData(draft, content);
  drawData(canvas, content);

  const penalties = MASKS.map((_, mask) => getPenalty(applyMask(draft, mask)));
  const mask = penalties.indexOf(Math.min(...penalties));
  const modules = applyMask(canvas, mask);

  drawFormat(modules, mask);

  return modules;
};
