import type { CropShape } from './cropShapes';

export interface Size {
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

export type Rotation = 0 | 90 | 180 | 270;

export interface CropState {
  zoom: number;
  rotation: Rotation;

  /** Mirrored, before it's rotated. */
  isFlipped: boolean;

  /** How far the image is moved from the middle, in pixels on the screen. */
  position: Point;
}

/** Everything in pixels on the screen. */
export interface CropLayout {
  /** The image before it's rotated. */
  image: Size;

  crop: Size;

  /** How far the image is moved from the middle, which is never so far that the cut out has an empty side. */
  position: Point;

  /** How far it can be moved, in each direction. */
  limit: Point;
}

export const INITIAL_CROP: CropState = { zoom: 1, rotation: 0, isFlipped: false, position: { x: 0, y: 0 } };

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 2;

/** A cut out that isn't square never gets wider than this. */
const MAX_CROP_WIDTH = 432;

/** How much of the frame's height an image takes up. Discord measures it while the modal still grows, which leaves this. */
const FRAME_SHARE = 0.9;

/** Browsers do the same with sizes, so what comes out of this looks as sharp as the image itself. */
const snapToPixelPart = (size: number) => Math.floor(size * 64) / 64;

const clamp = (value: number, limit: number) => Math.min(Math.max(value, -limit), limit);

const isSideways = (rotation: Rotation) => rotation % 180 !== 0;

const swap = ({ width, height }: Size): Size => ({ width: height, height: width });

/** As wide as the widest cut out, or wider when the image would be too low for it. */
const fitWideCrop = ({ width, height }: Size, aspectRatio: number): Size => {
  const ratio = width / height;
  const maxHeight = MAX_CROP_WIDTH / aspectRatio;

  if (ratio >= aspectRatio) {
    return { width: maxHeight * ratio, height: maxHeight };
  }

  const fittedWidth = Math.min(width, MAX_CROP_WIDTH);

  return { width: fittedWidth, height: fittedWidth / ratio };
};

/** The rotated image and its cut out at a zoom of 1. Turning it keeps its size. */
const fitInFrame = (natural: Size, frame: Size, { aspectRatio, isFixed }: CropShape, rotation: Rotation) => {
  const ratio = natural.width / natural.height;

  if (isFixed) {
    const visibleRatio = isSideways(rotation) ? 1 / ratio : ratio;
    const width = Math.min(frame.width, frame.height * aspectRatio);
    const crop = { width, height: width / aspectRatio };
    const visibleWidth = Math.max(crop.width, crop.height * visibleRatio);

    return { crop, visible: { width: visibleWidth, height: visibleWidth / visibleRatio } };
  }

  const fit = (size: Size) => (aspectRatio === 1 ? size : fitWideCrop(size, aspectRatio));
  const height = frame.height * FRAME_SHARE;
  const upright = fit({ width: snapToPixelPart(frame.height * ratio) * FRAME_SHARE, height });
  const visible = isSideways(rotation) ? fit(swap(upright)) : upright;

  const width =
    aspectRatio === 1
      ? Math.min(visible.width, visible.height)
      : Math.min(visible.width, MAX_CROP_WIDTH, height * aspectRatio);

  return { crop: { width, height: width / aspectRatio }, visible };
};

export const getLayout = (natural: Size, frame: Size, shape: CropShape, state: CropState): CropLayout => {
  const { zoom, rotation, position } = state;
  const { crop, visible } = fitInFrame(natural, frame, shape, rotation);
  const zoomed = { width: visible.width * zoom, height: visible.height * zoom };

  const limit = {
    x: Math.abs(zoomed.width - crop.width) / 2,
    y: Math.abs(zoomed.height - crop.height) / 2,
  };

  return {
    image: isSideways(rotation) ? swap(zoomed) : zoomed,
    crop,
    limit,
    position: { x: clamp(position.x, limit.x), y: clamp(position.y, limit.y) },
  };
};

/** A quarter turn to the right. */
export const rotate = ({ rotation, position, ...state }: CropState): CropState => ({
  ...state,
  rotation: ((rotation + 90) % 360) as Rotation,
  position: { x: -position.y, y: position.x },
});
