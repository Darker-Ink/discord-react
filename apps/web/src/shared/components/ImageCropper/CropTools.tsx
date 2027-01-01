import clsx from 'clsx';
import { AccessibilityAnnouncer, Clickable, ImageIcon, RotateIcon, Slider, Tooltip } from 'discord-mana';
import styles from './CropTools.module.css';
import { MAX_ZOOM, MIN_ZOOM } from './geometry';
import type { ImageCrop } from './useImageCrop';

interface CropToolsProps {
  crop: ImageCrop;
  disabled: boolean;
}

export const CropTools = ({ crop, disabled }: CropToolsProps) => {
  const rotate = () => {
    crop.rotate();
    AccessibilityAnnouncer.announce(`Rotated to ${(crop.state.rotation + 90) % 360} degrees`);
  };

  return (
    <div className={styles.tools}>
      <div className={styles.zoom}>
        <ImageIcon className={styles.zoomIcon} size="xxs" color="currentColor" />

        <div className={styles.slider}>
          <Slider
            aria-label="Image scale"
            minValue={MIN_ZOOM}
            maxValue={MAX_ZOOM}
            step={0.025}
            hideTooltip
            disabled={disabled}
            value={crop.state.zoom}
            formatValue={(zoom) => `${Math.round(zoom * 100)} percent`}
            onChange={crop.zoomTo}
          />
        </div>

        <ImageIcon className={styles.zoomIcon} size="md" color="currentColor" />
      </div>

      <Tooltip text="Rotate">
        <Clickable
          className={clsx(styles.rotate, { [styles.disabled]: disabled })}
          aria-label="Rotate clockwise"
          aria-disabled={disabled}
          onClick={disabled ? undefined : rotate}
        >
          <RotateIcon size="md" color="currentColor" />
        </Clickable>
      </Tooltip>
    </div>
  );
};
