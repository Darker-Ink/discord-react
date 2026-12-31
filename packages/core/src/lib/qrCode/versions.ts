/** The sizes of a QR code, with medium error correction. */
interface QrVersion {
  /** Codewords for the content in every block. */
  dataPerBlock: number;

  correctionPerBlock: number;
  blocks: number;
}

/** Versions 1 to 6. Bigger ones are made differently, and too dense for a small picture. */
const VERSIONS: QrVersion[] = [
  { dataPerBlock: 16, correctionPerBlock: 10, blocks: 1 },
  { dataPerBlock: 28, correctionPerBlock: 16, blocks: 1 },
  { dataPerBlock: 44, correctionPerBlock: 26, blocks: 1 },
  { dataPerBlock: 32, correctionPerBlock: 18, blocks: 2 },
  { dataPerBlock: 43, correctionPerBlock: 24, blocks: 2 },
  { dataPerBlock: 27, correctionPerBlock: 16, blocks: 4 },
];

/** What comes before the content (the kind and length) needs a codeword and a half, the end the other half. */
const OVERHEAD = 2;

export const chooseVersion = (length: number) => {
  const index = VERSIONS.findIndex(({ dataPerBlock, blocks }) => dataPerBlock * blocks >= length + OVERHEAD);

  if (index === -1) {
    throw new RangeError(`${length} bytes don't fit in a QR code`);
  }

  return { ...VERSIONS[index], number: index + 1, size: 21 + index * 4 };
};

export type ChosenVersion = ReturnType<typeof chooseVersion>;
