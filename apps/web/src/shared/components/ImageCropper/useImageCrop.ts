import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { useElementSize } from 'discord-mana';
import { useObjectUrl } from '@/shared/hooks/useObjectUrl';
import { readDataUri } from '@/shared/lib/readDataUri';
import { cropShapes, type CropShapeName } from './cropShapes';
import { createDrawing, cropStillImage } from './drawCrop';
import { INITIAL_CROP, getLayout, rotate, type CropState, type Point, type Size } from './geometry';
import { cropAnimation, isAnimated } from './gif/cropAnimation';

const isSameCrop = (a: CropState, b: CropState) => {
  const isSameView = a.zoom === b.zoom && a.rotation === b.rotation && a.isFlipped === b.isFlipped;

  return isSameView && a.position.x === b.position.x && a.position.y === b.position.y;
};

/** Everything about cropping one image: give it to `ImageCropper` to edit it, and call `exportImage` for the result. */
export const useImageCrop = (file: File, shapeName: CropShapeName) => {
  const shape = cropShapes[shapeName];

  const [state, setState] = useState(INITIAL_CROP);
  const [image, setImage] = useState<HTMLImageElement>();
  const [hasFailed, setHasFailed] = useState(false);

  const source = useObjectUrl(file);
  const abortController = useRef<AbortController>(null);
  const { ref: frameRef, width = 0, height = 0 } = useElementSize();

  useEffect(() => () => abortController.current?.abort(), []);

  const natural: Size | undefined = image && { width: image.naturalWidth, height: image.naturalHeight };
  const layout = natural && width > 0 ? getLayout(natural, { width, height }, shape, state) : undefined;
  const isEdited = !isSameCrop(state, INITIAL_CROP);

  /** Keeps the position inside what the new size allows. */
  const change = (next: CropState) => {
    setState(
      natural && width > 0 ? { ...next, position: getLayout(natural, { width, height }, shape, next).position } : next,
    );
  };

  /** A data URI. Animated images become a GIF. */
  const exportImage = async () => {
    if (!image || !natural || !layout) {
      throw new Error('The image has not loaded yet');
    }

    const drawing = createDrawing(natural, layout, state, shape);

    if (!(await isAnimated(file))) {
      return cropStillImage(image, drawing);
    }

    const { output } = drawing;
    const isWhole = !isEdited && output.width === natural.width && output.height === natural.height;

    if (isWhole) {
      return readDataUri(file);
    }

    abortController.current = new AbortController();

    try {
      return await cropAnimation(file, drawing, abortController.current.signal);
    } finally {
      abortController.current = null;
    }
  };

  return {
    shape,
    state,
    natural,
    layout,
    source,
    hasFailed,
    isEdited,
    frameRef,
    exportImage,

    /** Stops an export that still runs, and says whether there was one. */
    cancelExport: () => {
      const wasExporting = abortController.current !== null;

      abortController.current?.abort();
      abortController.current = null;

      return wasExporting;
    },

    /** For the image that shows `source`. */
    handleLoad: (event: SyntheticEvent<HTMLImageElement>) => setImage(event.currentTarget),

    handleError: () => setHasFailed(true),

    /** In pixels on the screen, from the middle. */
    moveTo: (position: Point) => change({ ...state, position }),

    zoomTo: (zoom: number) => change({ ...state, zoom }),
    rotate: () => change(rotate(state)),
    flip: () => change({ ...state, isFlipped: !state.isFlipped }),
    reset: () => setState(INITIAL_CROP),
  };
};

export type ImageCrop = ReturnType<typeof useImageCrop>;
