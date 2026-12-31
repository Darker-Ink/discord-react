import { compressPixels } from './compressPixels';
import { TRANSPARENT_INDEX, createPalette } from './createPalette';

const BLOCK_LENGTH = 255;

const COLOR_TABLE = 0b1000_0000;
const COLORS_256 = 0b111;

/** Clears the frame before the next one, and reads the transparent color. */
const FRAME_FLAGS = (2 << 2) | 1;

const toBytes = (text: string) => new TextEncoder().encode(text);

/** Numbers in a GIF are two bytes, the low one first. */
const toShort = (value: number) => [value & 255, (value >> 8) & 255];

/** Puts a GIF together, one frame at a time. */
export const createGif = (width: number, height: number) => {
  const parts: Uint8Array<ArrayBuffer>[] = [];
  const add = (...bytes: number[]) => parts.push(Uint8Array.from(bytes));

  parts.push(toBytes('GIF89a'));
  add(...toShort(width), ...toShort(height), 0, 0, 0);

  // Repeats forever.
  add(0x21, 0xff, 11);
  parts.push(toBytes('NETSCAPE2.0'));
  add(3, 1, 0, 0, 0);

  return {
    /** `duration` is in milliseconds. */
    addFrame: (rgba: Uint8ClampedArray, duration: number) => {
      const { palette, pixels } = createPalette(rgba);
      const { minimumCodeSize, bytes } = compressPixels(pixels);

      add(0x21, 0xf9, 4, FRAME_FLAGS, ...toShort(Math.round(duration / 10)), TRANSPARENT_INDEX, 0);
      add(0x2c, 0, 0, 0, 0, ...toShort(width), ...toShort(height), COLOR_TABLE | COLORS_256);
      add(...palette, minimumCodeSize);

      for (let start = 0; start < bytes.length; start += BLOCK_LENGTH) {
        const block = bytes.slice(start, start + BLOCK_LENGTH);

        add(block.length);
        parts.push(block);
      }

      add(0);
    },

    finish: () => {
      add(0x3b);

      return new Blob(parts, { type: 'image/gif' });
    },
  };
};
