import { createCodewords } from './createCodewords';
import { drawFormat, drawPatterns, type QrDraft } from './drawPatterns';
import { getPenalty, MASKS } from './masks';
import type { QrModules } from './types';
import { chooseVersion } from './versions';

export type { QrModules } from './types';

/** Fills what's free in pairs of columns, from the bottom right in a zigzag. */
const drawContent = (draft: QrDraft, codewords: number[], mask: number) => {
  const { length: size } = draft;
  const isMasked = MASKS[mask];
  let bit = 0;

  for (let pair = 0; pair < (size - 1) / 2; pair += 1) {
    // Column 6 is the timing pattern.
    const right = size - 1 - pair * 2 > 6 ? size - 1 - pair * 2 : size - 2 - pair * 2;

    for (let step = 0; step < size; step += 1) {
      const row = pair % 2 === 0 ? size - 1 - step : step;

      for (const column of [right, right - 1]) {
        if (draft[row][column] === null) {
          const isSet = ((codewords[bit >> 3] ?? 0) >> (7 - (bit & 7))) & 1;

          draft[row][column] = (isSet === 1) !== isMasked(row, column);
          bit += 1;
        }
      }
    }
  }
};

const draw = (size: number, codewords: number[], mask: number): QrModules => {
  const draft: QrDraft = Array.from({ length: size }, () => Array<boolean | null>(size).fill(null));

  drawPatterns(draft);
  drawFormat(draft, mask);
  drawContent(draft, codewords, mask);

  return draft.map((row) => row.map(Boolean));
};

/** Up to 106 bytes, with medium error correction. That's enough for a logo in the middle. */
export const createQrCode = (text: string): QrModules => {
  const bytes = new TextEncoder().encode(text);
  const version = chooseVersion(bytes.length);
  const codewords = createCodewords(bytes, version);
  const options = MASKS.map((_, mask) => draw(version.size, codewords, mask));
  const penalties = options.map(getPenalty);

  return options[penalties.indexOf(Math.min(...penalties))];
};
