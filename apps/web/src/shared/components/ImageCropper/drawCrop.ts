import type { CropShape } from './cropShapes';
import type { CropLayout, CropState, Size } from './geometry';

/** Where to draw the image, in pixels of the result. It can be sent to a worker. */
export interface CropDrawing {
  output: Size;
  image: Size;
  position: { x: number; y: number };
  rotation: CropState['rotation'];
  isFlipped: boolean;
}

export const createDrawing = (
  natural: Size,
  { image, crop, position }: CropLayout,
  { rotation, isFlipped }: CropState,
  { maxWidth }: CropShape,
): CropDrawing => {
  // As sharp as the image is, up to what's useful.
  const width = Math.max(Math.round(Math.min((crop.width * natural.width) / image.width, maxWidth)), 1);
  const scale = width / crop.width;

  return {
    output: { width, height: Math.max(Math.round(crop.height * scale), 1) },
    image: { width: image.width * scale, height: image.height * scale },
    position: { x: position.x * scale, y: position.y * scale },
    rotation,
    isFlipped,
  };
};

/** The canvas needs the size of `output`. */
export const drawCrop = (
  context: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  source: CanvasImageSource,
  { output, image, position, rotation, isFlipped }: CropDrawing,
) => {
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, output.width, output.height);
  context.imageSmoothingQuality = 'high';

  context.translate(output.width / 2 + position.x, output.height / 2 + position.y);
  context.rotate((rotation * Math.PI) / 180);
  context.scale(isFlipped ? -1 : 1, 1);
  context.drawImage(source, -image.width / 2, -image.height / 2, image.width, image.height);
};

export const cropStillImage = (source: CanvasImageSource, drawing: CropDrawing) => {
  const canvas = document.createElement('canvas');

  canvas.width = drawing.output.width;
  canvas.height = drawing.output.height;
  drawCrop(canvas.getContext('2d')!, source, drawing);

  return canvas.toDataURL('image/png');
};
