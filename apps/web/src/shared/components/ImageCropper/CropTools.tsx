import { intl, t } from '@discord/i18n';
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

    AccessibilityAnnouncer.announce(
      intl.formatToPlainString(t.AVATAR_UPLOAD_ROTATE_ANNOUNCEMENT, { degrees: (crop.state.rotation + 90) % 360 }),
    );
  };

  return (
    <div className={styles.tools}>
      <div className={styles.zoom}>
        <ImageIcon className={styles.zoomIcon} size="xxs" color="currentColor" />

        <div className={styles.slider}>
          <Slider
            aria-label={intl.string(t.IMAGE_UPLOAD_SCALE_A11Y_LABEL)}
            minValue={MIN_ZOOM}
            maxValue={MAX_ZOOM}
            step={0.025}
            hideTooltip
            disabled={disabled}
            value={crop.state.zoom}
            formatValue={(zoom) =>
              intl.formatToPlainString(t.IMAGE_UPLOAD_SCALE_VALUE_A11Y_LABEL, { percent: Math.round(zoom * 100) })
            }
            onChange={crop.zoomTo}
          />
        </div>

        <ImageIcon className={styles.zoomIcon} size="md" color="currentColor" />
      </div>

      <Tooltip text={intl.string(t.AVATAR_UPLOAD_ROTATE)} ariaHidden>
        <Clickable
          className={clsx(styles.rotate, { [styles.disabled]: disabled })}
          aria-label={intl.string(t.AVATAR_UPLOAD_ROTATE_ARIA_LABEL)}
          aria-disabled={disabled}
          onClick={disabled ? undefined : rotate}
        >
          <RotateIcon size="md" color="currentColor" />
        </Clickable>
      </Tooltip>
    </div>
  );
};
