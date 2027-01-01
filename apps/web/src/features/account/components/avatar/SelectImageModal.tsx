import { intl, t } from '@discord/i18n';
import { ImagePlusIcon, Modal, Text, type ModalRenderProps } from 'discord-mana';
import type { CropShapeName } from '@/shared/components/ImageCropper';
import { readImage } from '@/shared/components/ImageUpload/readImage';
import { cropImage, fileTooBig } from '@/features/account/lib/imageModals';
import { GifTile } from './GifTile';
import { ImageSourceTile } from './ImageSourceTile';
import { RecentAvatars } from './RecentAvatars';
import styles from './SelectImageModal.module.css';

const IMAGE_TYPES = '.jpg,.jpeg,.jfif,.png,.gif,.webp,.avif';

export interface SelectImageModalProps extends ModalRenderProps {
  shape: CropShapeName;

  /** Gets the image after it's cropped, and the name of the file it was. */
  onSelect: (dataUri: string, fileName: string) => unknown;

  /** Opens a GIF picker. Without it there's only uploading. */
  pickGif?: () => Promise<File | null>;

  title?: string;
  uploadText?: string;

  /** Like the recommended size, under the buttons. */
  hint?: string;

  /** In bytes. */
  maxSize?: number;

  /** Offers the user's old avatars, when it's for an avatar. */
  hasRecentAvatars?: boolean;
}

/** Upload an image, pick a GIF or go back to an old avatar. Then it can be cropped. */
export const SelectImageModal = ({
  shape,
  onSelect,
  pickGif,
  title = intl.string(t.SELECT_IMAGE_MODAL_TITLE),
  uploadText = intl.string(t.UPLOAD_IMAGE),
  hint,
  maxSize,
  hasRecentAvatars = shape === 'avatar',
  ...props
}: SelectImageModalProps) => {
  const crop = (file: File) => {
    void cropImage.open({
      file,
      shape,

      onCrop: async (dataUri) => {
        await onSelect(dataUri, file.name);
        props.onClose();
      },
    });
  };

  const checkUpload = async (upload: File) => {
    if (maxSize && upload.size > maxSize) {
      void fileTooBig.open({ maxSize });
    } else if (await readImage(upload)) {
      crop(upload);
    }
  };

  const chooseGif = async () => {
    const gif = await pickGif?.();

    if (gif) {
      crop(gif);
    }
  };

  /** Without it Discord only shows the first image of a GIF. */
  const needsNitro = shape === 'avatar' || shape === 'banner';

  return (
    <Modal {...props} size="md" title={title}>
      <div className={styles.content}>
        <div className={styles.sources}>
          <ul className={styles.tiles} aria-label={intl.string(t.SELECT_IMAGE_MODAL_OPTIONS_ARIA_LABEL)}>
            <li>
              <ImageSourceTile
                icon={ImagePlusIcon}
                label={uploadText}
                accept={IMAGE_TYPES}
                needsNitro={shape === 'banner'}
                onFile={(file) => void checkUpload(file)}
              />
            </li>

            {pickGif && (
              <li>
                <GifTile needsNitro={needsNitro} onClick={() => void chooseGif()} />
              </li>
            )}
          </ul>

          {hint && (
            <Text className={styles.hint} variant="body-sm/normal" color="text-muted">
              {hint}
            </Text>
          )}
        </div>

        {hasRecentAvatars && <RecentAvatars onSelect={crop} />}
      </div>
    </Modal>
  );
};
