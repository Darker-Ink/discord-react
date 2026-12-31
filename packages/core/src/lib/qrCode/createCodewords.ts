import { createErrorCorrection } from './errorCorrection';
import type { ChosenVersion } from './versions';

const BYTE_MODE = 0b0100;

/** For the space that is left. */
const FILLERS = [0xec, 0x11];

/** The bytes after 4 bits for the mode and 8 for the length, so everything is off by half a byte. */
const createData = (bytes: Uint8Array, capacity: number) => {
  const values = [
    BYTE_MODE,
    bytes.length >> 4,
    bytes.length & 15,
    ...[...bytes].flatMap((byte) => [byte >> 4, byte & 15]),
    0,
  ];

  const data: number[] = [];

  for (let index = 0; index < values.length; index += 2) {
    data.push((values[index] << 4) | values[index + 1]);
  }

  while (data.length < capacity) {
    data.push(FILLERS[(data.length - bytes.length) % 2]);
  }

  return data;
};

/** Takes one from every block in turn, so a stain doesn't hit only one of them. */
const interleave = (blocks: number[][]) => blocks[0].flatMap((_, index) => blocks.map((block) => block[index]));

/** Everything that's drawn, in the order it's drawn in. */
export const createCodewords = (bytes: Uint8Array, version: ChosenVersion) => {
  const { dataPerBlock, correctionPerBlock, blocks: count } = version;
  const data = createData(bytes, dataPerBlock * count);

  const blocks = Array.from({ length: count }, (_, index) => {
    return data.slice(index * dataPerBlock, (index + 1) * dataPerBlock);
  });

  const corrections = blocks.map((block) => createErrorCorrection(block, correctionPerBlock));

  return [...interleave(blocks), ...interleave(corrections)];
};
