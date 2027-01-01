import { intl, t } from '@discord/i18n';
import { useId, useRef } from 'react';
import clsx from 'clsx';
import { CircleErrorIcon, FocusRing, HiddenVisually, KeyCombo, Text } from 'discord-mana';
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
  const helpId = useId();
  const isDisabled = disabled || hasFailed;
  const canMove = Boolean(layout && (layout.limit.x > 0 || layout.limit.y > 0));

  return (
    <div role="group" aria-label={label}>
      <div ref={ringRef} className={styles.editor}>
        <FocusRing within ringTarget={ringRef}>
          <div ref={frameRef} className={styles.frame}>
            {hasFailed ? (
              <Text className={styles.error} variant="body-md/normal" color="text-feedback-critical">
                <CircleErrorIcon size="sm" color="currentColor" />
                {intl.string(t.LOAD_IMAGE_ERROR)}
              </Text>
            ) : (
              <>
                {layout && (
                  <CropPositionInputs
                    crop={crop}
                    layout={layout}
                    disabled={isDisabled}
                    aria-describedby={canMove ? undefined : helpId}
                  />
                )}

                <CropPreview crop={crop} disabled={isDisabled} />
              </>
            )}
          </div>
        </FocusRing>
      </div>

      <HiddenVisually id={helpId}>
        {layout && !canMove ? intl.string(t.IMAGE_CROP_KEYBOARD_CANNOT_REPOSITION) : null}
      </HiddenVisually>

      {!hasFailed && (
        <Text
          className={clsx(styles.keyboardHint, { [styles.movable]: canMove })}
          variant="body-xs/normal"
          color="text-muted"
          aria-hidden
        >
          {canMove
            ? intl.format(t.IMAGE_CROP_KEYBOARD_HINT, {
                arrowKeys: '',
                arrowKeysHook: (_, key) => <KeyCombo key={key} shortcut="up+down+left+right" />,
                shiftKey: '',
                shiftKeyHook: (_, key) => <KeyCombo key={key} shortcut="shift" />,
              })
            : intl.string(t.IMAGE_CROP_KEYBOARD_CANNOT_REPOSITION)}
        </Text>
      )}

      <CropTools crop={crop} disabled={isDisabled} />
    </div>
  );
};
