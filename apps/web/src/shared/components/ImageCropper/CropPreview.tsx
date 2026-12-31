import { useRef, type PointerEvent } from 'react';
import clsx from 'clsx';
import type { Point } from './geometry';
import styles from './CropPreview.module.css';
import type { ImageCrop } from './useImageCrop';

interface CropPreviewProps {
  crop: ImageCrop;
  disabled: boolean;
}

/** The image, which can be dragged, behind the part that stays. */
export const CropPreview = ({ crop, disabled }: CropPreviewProps) => {
  const { layout, shape, state, source } = crop;

  /** Where the image would be if the pointer were in the corner of the screen. */
  const dragOrigin = useRef<Point>(null);

  const startDragging = (event: PointerEvent<HTMLElement>) => {
    if (!layout || disabled || event.button !== 0) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    dragOrigin.current = { x: layout.position.x - event.clientX, y: layout.position.y - event.clientY };
  };

  const drag = (event: PointerEvent) => {
    if (dragOrigin.current) {
      crop.moveTo({ x: dragOrigin.current.x + event.clientX, y: dragOrigin.current.y + event.clientY });
    }
  };

  const stopDragging = () => {
    dragOrigin.current = null;
  };

  return (
    <>
      <img
        className={clsx(styles.image, { [styles.disabled]: disabled })}
        src={source}
        alt=""
        draggable={false}
        style={
          layout
            ? {
                width: layout.image.width,
                height: layout.image.height,
                translate: `${layout.position.x}px ${layout.position.y}px`,
                rotate: `${state.rotation}deg`,
              }
            : { visibility: 'hidden' }
        }
        onLoad={crop.handleLoad}
        onError={crop.handleError}
        onPointerDown={startDragging}
        onPointerMove={drag}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
      />

      {layout && <div className={clsx(styles.outline, styles[shape.outline])} style={layout.crop} />}
    </>
  );
};
