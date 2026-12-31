const COLOR_BITS = 8;
const CLEAR_CODE = 1 << COLOR_BITS;
const END_CODE = CLEAR_CODE + 1;
const MAX_CODE = 4095;

/** LZW, the compression that GIF uses. Runs of colors that came by before get a code of their own. */
export const compressPixels = (pixels: Uint8Array) => {
  const bytes: number[] = [];

  let buffer = 0;
  let bufferedBits = 0;
  let codeSize = COLOR_BITS + 1;
  let nextCode = END_CODE + 1;
  let codes = new Map<number, number>();

  const write = (code: number) => {
    buffer |= code << bufferedBits;
    bufferedBits += codeSize;

    while (bufferedBits >= 8) {
      bytes.push(buffer & 255);
      buffer >>>= 8;
      bufferedBits -= 8;
    }
  };

  const reset = () => {
    write(CLEAR_CODE);
    codes = new Map();
    codeSize = COLOR_BITS + 1;
    nextCode = END_CODE + 1;
  };

  reset();

  let run = pixels[0];

  for (let i = 1; i < pixels.length; i++) {
    const key = (run << COLOR_BITS) | pixels[i];
    const code = codes.get(key);

    if (code !== undefined) {
      run = code;
      continue;
    }

    write(run);
    run = pixels[i];

    if (nextCode > MAX_CODE) {
      reset();
    } else {
      codes.set(key, nextCode);

      // The reader is one code behind, so the size grows one code later than you'd expect.
      if (nextCode === 1 << codeSize) {
        codeSize++;
      }

      nextCode++;
    }
  }

  write(run);
  write(END_CODE);

  if (bufferedBits > 0) {
    bytes.push(buffer & 255);
  }

  return { minimumCodeSize: COLOR_BITS, bytes: Uint8Array.from(bytes) };
};
