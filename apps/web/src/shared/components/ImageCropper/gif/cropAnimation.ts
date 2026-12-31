import type { CropDrawing } from '@/shared/components/ImageCropper/drawCrop';
import { readDataUri } from '@/shared/lib/readDataUri';
import type { CropAnimationRequest, CropAnimationResponse } from './cropAnimation.worker';

const ANIMATED_TYPES = ['image/gif', 'image/webp', 'image/avif'];

/** If the image moves. Without `ImageDecoder` there's no way to crop one that does, so it counts as a still image. */
export const isAnimated = async (file: Blob) => {
  if (!ANIMATED_TYPES.includes(file.type) || !('ImageDecoder' in window)) {
    return false;
  }

  try {
    const decoder = new ImageDecoder({ data: await file.arrayBuffer(), type: file.type });

    await decoder.tracks.ready;

    const isMoving = decoder.tracks.selectedTrack?.animated ?? false;

    decoder.close();

    return isMoving;
  } catch {
    return false;
  }
};

/** Crops every frame, and gives a GIF. It takes a while, so it happens in a worker. */
export const cropAnimation = (file: Blob, drawing: CropDrawing, signal: AbortSignal) => {
  const worker = new Worker(new URL('./cropAnimation.worker.ts', import.meta.url), { type: 'module' });

  return new Promise<string>((resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason));
    worker.onerror = ({ message }) => reject(new Error(message));

    worker.onmessage = ({ data }: MessageEvent<CropAnimationResponse>) => {
      if ('gif' in data) {
        resolve(readDataUri(data.gif));
      } else {
        reject(new Error(data.error));
      }
    };

    worker.postMessage({ file, drawing } satisfies CropAnimationRequest);
  }).finally(() => worker.terminate());
};
