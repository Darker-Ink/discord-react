import { useState } from 'react';
import { GifIcon, ImagePlusIcon, InlineNotice, Modal, Text, type ModalRenderProps } from 'discord-mana';
import type { CropShapeName } from '@/shared/components/ImageCropper';
import { checkFile } from '@/shared/components/FileDropField/checkFile';
import { cropImage } from '@/features/account/lib/imageModals';
import type { RecentAvatar } from '@/features/account/lib/recentAvatars';
import { ImageSourceTile } from './ImageSourceTile';
import { RecentAvatars } from './RecentAvatars';
import styles from './SelectImageModal.module.css';

const EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'avif'];

export interface SelectImageModalProps extends ModalRenderProps {
  shape: CropShapeName;

  /** Gets the image after it's cropped. */
  onSelect: (dataUri: string) => unknown;

  /** Opens a GIF picker. Without it there's only uploading. */
  pickGif?: () => Promise<File | null>;

  title?: string;
  uploadText?: string;

  /** Like the recommended size, under the buttons. */
  hint?: string;

  /** In bytes. */
  maxSize?: number;

  /** Shows the avatars this person had before. */
  recentAvatars?: { userId: string; avatars: RecentAvatar[] };
}

/** Upload an image, pick a GIF or go back to an old avatar. Then it can be cropped. */
export const SelectImageModal = ({
  shape,
  onSelect,
  pickGif,
  title = 'Select an Image',
  uploadText = 'Upload Image',
  hint,
  maxSize,
  recentAvatars,
  ...props
}: SelectImageModalProps) => {
  const [error, setError] = useState<string>();

  const crop = (file: File) => {
    setError(undefined);

    void cropImage.open({
      file,
      shape,

      onCrop: async (dataUri) => {
        await onSelect(dataUri);
        props.onClose();
      },
    });
  };

  const checkUpload = async (upload: File) => {
    const result = await checkFile(upload, { extensions: EXTENSIONS, maxSize });

    if ('error' in result) {
      setError(result.error);
    } else {
      crop(result.file);
    }
  };

  const chooseGif = async () => {
    const gif = await pickGif?.();

    if (gif) {
      crop(gif);
    }
  };

  return (
    <Modal {...props} size="md" title={title}>
      <div className={styles.content}>
        {error && <InlineNotice type="critical" role="alert" message={error} />}

        <div className={styles.sources}>
          <div className={styles.tiles}>
            <ImageSourceTile
              icon={ImagePlusIcon}
              label={uploadText}
              accept={EXTENSIONS.map((extension) => `.${extension}`).join()}
              onFile={(file) => void checkUpload(file)}
            />

            {pickGif && <ImageSourceTile icon={GifIcon} label="Choose GIF" onClick={() => void chooseGif()} />}
          </div>

          {hint && (
            <Text variant="body-sm/normal" color="text-muted">
              {hint}
            </Text>
          )}
        </div>

        {recentAvatars && <RecentAvatars {...recentAvatars} onSelect={crop} onError={setError} />}
      </div>
    </Modal>
  );
};
