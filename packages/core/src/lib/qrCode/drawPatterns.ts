/** Null where there's nothing yet. */
export type QrDraft = (boolean | null)[][];

const FORMAT_POLYNOMIAL = 0b10100110111;
const FORMAT_MASK = 0b101010000010010;

/** Concentric squares: dark in the middle, a light ring and a dark one, and light around that. */
const drawSquare = (draft: QrDraft, row: number, column: number, center: number, radius: number) => {
  for (let y = -radius; y <= radius; y += 1) {
    for (let x = -radius; x <= radius; x += 1) {
      const distance = Math.max(Math.abs(x), Math.abs(y));

      if (draft[row + y]?.[column + x] !== undefined) {
        draft[row + y][column + x] = distance <= center || distance === center + 2;
      }
    }
  }
};

/** 5 bits, with 10 more to correct errors. Medium error correction is `00`, so only the mask is left. */
const createFormat = (mask: number) => {
  const data = mask << 10;
  let remainder = data;

  for (let bit = 14; bit >= 10; bit -= 1) {
    if (remainder & (1 << bit)) {
      remainder ^= FORMAT_POLYNOMIAL << (bit - 10);
    }
  }

  return (data | remainder) ^ FORMAT_MASK;
};

/** Which mask it has. It's there twice, next to the corners. */
export const drawFormat = (draft: QrDraft, mask: number) => {
  const { length: size } = draft;
  const format = createFormat(mask);

  for (let bit = 0; bit < 15; bit += 1) {
    const isDark = ((format >> bit) & 1) === 1;

    // The lines at 6 are the timing pattern, so one of these skips over it.
    const nearCorner = bit < 6 ? bit : bit + 1;

    if (bit < 8) {
      draft[nearCorner][8] = isDark;
      draft[8][size - 1 - bit] = isDark;
    } else {
      draft[8][bit === 8 ? 7 : 14 - bit] = isDark;
      draft[size - 15 + bit][8] = isDark;
    }
  }

  draft[size - 8][8] = true;
};

/** What scanners find the code with. */
export const drawPatterns = (draft: QrDraft) => {
  const last = draft.length - 1;

  for (let index = 8; index < last - 7; index += 1) {
    draft[6][index] = index % 2 === 0;
    draft[index][6] = index % 2 === 0;
  }

  drawSquare(draft, 3, 3, 1, 4);
  drawSquare(draft, 3, last - 3, 1, 4);
  drawSquare(draft, last - 3, 3, 1, 4);

  // The smallest size doesn't need one.
  if (draft.length > 21) {
    drawSquare(draft, last - 6, last - 6, 0, 2);
  }
};
