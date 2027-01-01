import type { Dave } from './loadDave';

export type Frame = RTCEncodedAudioFrame | RTCEncodedVideoFrame;

interface TransformOptions {
  dave: Dave;
  frame: Frame;

  /** The most it can have afterwards. */
  capacity: number;

  /** Changes it in place. Returns its new length, or 0 if it can't. */
  run: (pointer: number, length: number, capacity: number) => number;
}

/** Lets the library change what's in a frame. Returns whether it worked. */
export const transformFrame = ({ dave, frame, capacity, run }: TransformOptions) => {
  const pointer = dave._malloc(capacity);

  try {
    dave.HEAPU8.set(new Uint8Array(frame.data), pointer);

    const length = run(pointer, frame.data.byteLength, capacity);

    if (length > 0) {
      frame.data = dave.HEAPU8.slice(pointer, pointer + length).buffer;
    }

    return length > 0;
  } finally {
    dave._free(pointer);
  }
};
