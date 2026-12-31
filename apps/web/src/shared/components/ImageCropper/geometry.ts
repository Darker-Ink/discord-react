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

  /** How far the image is moved from the middle, as a part of its own size. It stays right when the size changes. */
  offset: Point;
}

/** Everything in pixels on the screen. */
export interface CropLayout {
  /** The image before it's rotated. */
  image: Size;

  crop: Size;

  /** How far the image is moved from the middle. */
  position: Point;

  /** How far it can be moved, in each direction. */
  limit: Point;
}

export const INITIAL_CROP: CropState = { zoom: 1, rotation: 0, offset: { x: 0, y: 0 } };

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 2;

const clamp = (value: number, limit: number) => Math.min(Math.max(value, -limit), limit);

const isSideways = (rotation: Rotation) => rotation % 180 !== 0;

const swap = ({ width, height }: Size): Size => ({ width: height, height: width });

/** The image after it's zoomed and rotated. */
const getVisibleSize = ({ image }: Pick<CropLayout, 'image'>, rotation: Rotation) => {
  return isSideways(rotation) ? swap(image) : image;
};

/** Fits the image and the cut out in the frame. At the lowest zoom the image just covers the cut out. */
export const getLayout = (natural: Size, frame: Size, { aspectRatio }: CropShape, state: CropState): CropLayout => {
  const { zoom, rotation, offset } = state;
  const { width, height } = isSideways(rotation) ? swap(natural) : natural;
  const ratio = width / height;

  const cropWidth = Math.min(frame.width, frame.height * Math.min(aspectRatio, ratio));
  const crop = { width: cropWidth, height: cropWidth / aspectRatio };
  const visibleWidth = Math.max(crop.width, crop.height * ratio) * zoom;
  const visible = { width: visibleWidth, height: visibleWidth / ratio };

  const limit = {
    x: Math.max((visible.width - crop.width) / 2, 0),
    y: Math.max((visible.height - crop.height) / 2, 0),
  };

  return {
    image: isSideways(rotation) ? swap(visible) : visible,
    crop,
    limit,
    position: { x: clamp(offset.x * visible.width, limit.x), y: clamp(offset.y * visible.height, limit.y) },
  };
};

export const moveTo = (state: CropState, layout: CropLayout, { x, y }: Point): CropState => {
  const visible = getVisibleSize(layout, state.rotation);

  return {
    ...state,
    offset: { x: clamp(x, layout.limit.x) / visible.width, y: clamp(y, layout.limit.y) / visible.height },
  };
};

/** A quarter turn to the right. */
export const rotate = ({ zoom, rotation, offset }: CropState): CropState => ({
  zoom,
  rotation: ((rotation + 90) % 360) as Rotation,
  offset: { x: -offset.y, y: offset.x },
});
