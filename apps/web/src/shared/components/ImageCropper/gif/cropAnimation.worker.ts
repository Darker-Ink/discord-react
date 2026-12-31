import { drawCrop, type CropDrawing } from '@/shared/components/ImageCropper/drawCrop';
import { createGif } from './createGif';

export interface CropAnimationRequest {
  file: Blob;
  drawing: CropDrawing;
}

export type CropAnimationResponse = { gif: Blob } | { error: string };

/** Browsers show frames that are shorter than this for longer. */
const MIN_DURATION = 20;
const DEFAULT_DURATION = 100;

const cropAnimation = async ({ file, drawing }: CropAnimationRequest) => {
  const { width, height } = drawing.output;
  const context = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true })!;
  const decoder = new ImageDecoder({ data: await file.arrayBuffer(), type: file.type });
  const gif = createGif(width, height);

  await Promise.all([decoder.tracks.ready, decoder.completed]);

  const frameCount = decoder.tracks.selectedTrack?.frameCount ?? 1;

  for (let frameIndex = 0; frameIndex < frameCount; frameIndex++) {
    const { image: frame } = await decoder.decode({ frameIndex });
    const duration = (frame.duration ?? 0) / 1000;

    drawCrop(context, frame, drawing);
    frame.close();

    gif.addFrame(context.getImageData(0, 0, width, height).data, duration < MIN_DURATION ? DEFAULT_DURATION : duration);
  }

  decoder.close();

  return gif.finish();
};

const respond = (response: CropAnimationResponse) => self.postMessage(response);

self.onmessage = async ({ data }: MessageEvent<CropAnimationRequest>) => {
  try {
    respond({ gif: await cropAnimation(data) });
  } catch (error) {
    respond({ error: String(error) });
  }
};
