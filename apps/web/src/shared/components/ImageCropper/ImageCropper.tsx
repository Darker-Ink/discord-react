import { useRef } from 'react';
import { CircleErrorIcon, FocusRing, KeyCombo, Text } from 'discord-mana';
import { CropPositionInputs } from './CropPositionInputs';
import { CropPreview } from './CropPreview';
import { CropTools } from './CropTools';
import styles from './ImageCropper.module.css';
import type { ImageCrop } from './useImageCrop';

export interface ImageCropperProps {
  /** From `useImageCrop`. */
  crop: ImageCrop;

  disabled?: boolean;

  /** Read out by screen readers, like "Image editor, cat.png". */
  'aria-label': string;
}

/** Drag, zoom and rotate an image to choose the part that stays. */
export const ImageCropper = ({ crop, disabled = false, 'aria-label': label }: ImageCropperProps) => {
  const { layout, hasFailed, frameRef } = crop;
  const ringRef = useRef<HTMLDivElement>(null);
  const isDisabled = disabled || hasFailed;

  return (
    <div role="group" aria-label={label}>
      <div ref={ringRef} className={styles.editor}>
        <FocusRing within ringTarget={ringRef}>
          <div ref={frameRef} className={styles.frame}>
            {hasFailed ? (
              <Text className={styles.error} variant="body-md/normal" color="text-feedback-critical" role="alert">
                <CircleErrorIcon size="sm" color="currentColor" />
                Failed to load the image. Please try again.
              </Text>
            ) : (
              <>
                {layout && <CropPositionInputs crop={crop} layout={layout} disabled={isDisabled} />}
                <CropPreview crop={crop} disabled={isDisabled} />
              </>
            )}
          </div>
        </FocusRing>
      </div>

      <Text className={styles.keyboardHint} variant="body-xs/normal" color="text-muted" aria-hidden>
        <KeyCombo shortcut="up+down+left+right" /> to reposition. Hold <KeyCombo shortcut="shift" /> to move faster.
      </Text>

      <CropTools crop={crop} disabled={isDisabled} />
    </div>
  );
};
