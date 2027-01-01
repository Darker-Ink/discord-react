import { useRef, type ComponentType } from 'react';
import {
  FlipHorizontalIcon,
  FocusRing,
  IconButton,
  MagnifyingGlassMinusIcon,
  MagnifyingGlassPlusIcon,
  RotateIcon,
  Slider,
  Text,
  Tooltip,
  type IconProps,
} from 'discord-mana';
import { intl, t } from '@discord-react/intl';
import { CropImage, CropPositionInputs, type ImageCrop } from '@/shared/components/ImageCropper';
import styles from './EmojiCropper.module.css';

interface EmojiCropperProps {
  crop: ImageCrop;
  disabled: boolean;
}

interface ToolButtonProps {
  label: string;
  icon: ComponentType<IconProps>;
  disabled: boolean;
  onClick: () => void;
}

const MAX_ZOOM = 4;
const ZOOM_STEP = 0.025;

const ToolButton = ({ label, ...props }: ToolButtonProps) => (
  <Tooltip text={label}>
    <IconButton {...props} type="button" size="sm" variant="icon-only" aria-label={label} />
  </Tooltip>
);

/** Drag, rotate, flip and zoom an image to choose the part that becomes an emoji. */
export const EmojiCropper = ({ crop, disabled }: EmojiCropperProps) => {
  const { layout, natural, state, frameRef } = crop;
  const ringRef = useRef<HTMLDivElement>(null);

  // People see 1 for an image that fits, the crop itself has 1 for one that covers everything.
  const coverZoom = natural ? Math.max(natural.width, natural.height) / Math.min(natural.width, natural.height) : 1;
  const zoom = state.zoom * coverZoom;

  const zoomTo = (next: number) => crop.zoomTo(Math.min(Math.max(next, 1), MAX_ZOOM) / coverZoom);

  return (
    <div className={styles.cropper}>
      <FocusRing within ringTarget={ringRef}>
        <div ref={ringRef} className={styles.frame}>
          <div ref={frameRef} className={styles.size} />
          {layout && <CropPositionInputs crop={crop} layout={layout} disabled={disabled} />}
          <CropImage crop={crop} disabled={disabled} />

          {layout && (
            <div className={styles.outline}>
              <Text className={styles.hint} variant="body-xs/normal" color="text-strong">
                {intl.string(t.EMOJI_STUDIO_PAN_HINT)}
              </Text>
            </div>
          )}
        </div>
      </FocusRing>

      <div className={styles.tools}>
        <div className={styles.group}>
          <ToolButton
            label={intl.string(t.EMOJI_STUDIO_ROTATE)}
            icon={RotateIcon}
            disabled={disabled}
            onClick={() => crop.rotate()}
          />

          <ToolButton
            label={intl.string(t.EMOJI_STUDIO_FLIP_IMAGE)}
            icon={FlipHorizontalIcon}
            disabled={disabled}
            onClick={() => crop.flip()}
          />
        </div>

        <div className={styles.zoom}>
          <ToolButton
            label={intl.string(t.EMOJI_STUDIO_ZOOM_OUT)}
            icon={MagnifyingGlassMinusIcon}
            disabled={disabled}
            onClick={() => zoomTo(zoom - ZOOM_STEP)}
          />

          <div className={styles.slider}>
            <Slider
              aria-label={intl.string(t.EMOJI_STUDIO_ZOOM_RATIO)}
              minValue={1}
              maxValue={MAX_ZOOM}
              step={ZOOM_STEP}
              hideTooltip
              disabled={disabled}
              value={zoom}
              formatValue={(value) =>
                intl.formatToPlainString(t.IMAGE_UPLOAD_SCALE_VALUE_A11Y_LABEL, { percent: Math.round(value * 100) })
              }
              onChange={zoomTo}
            />
          </div>

          <ToolButton
            label={intl.string(t.EMOJI_STUDIO_ZOOM_IN)}
            icon={MagnifyingGlassPlusIcon}
            disabled={disabled}
            onClick={() => zoomTo(zoom + ZOOM_STEP)}
          />
        </div>
      </div>
    </div>
  );
};
