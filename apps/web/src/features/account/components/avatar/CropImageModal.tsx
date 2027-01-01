import { intl, t } from '@discord/i18n';
import { Modal, TextButton, type ModalRenderProps } from 'discord-mana';
import { useSubmit } from '@/features/modals';
import { ImageCropper, useImageCrop, type CropShapeName } from '@/shared/components/ImageCropper';
import styles from './CropImageModal.module.css';

export interface CropImageModalProps extends ModalRenderProps {
  file: File;
  shape: CropShapeName;

  /** The modal closes after this. A GIF stays a GIF, and everything else becomes a PNG. */
  onCrop: (dataUri: string) => unknown;
}

export const CropImageModal = ({ file, shape, onCrop, ...props }: CropImageModalProps) => {
  const crop = useImageCrop(file, shape);
  const { submit, isPending, error } = useSubmit(async () => onCrop(await crop.exportImage()), props.onClose);

  return (
    <Modal
      {...props}
      size="md"
      title={intl.string(t.AVATAR_UPLOAD_EDIT_MEDIA)}
      notice={error ? { message: error, type: 'critical', role: 'alert' } : undefined}
      actionBarInput={
        <TextButton text={intl.string(t.RESET)} disabled={!crop.isEdited || isPending} onClick={crop.reset} />
      }
      actions={[
        { text: intl.string(t.AVATAR_UPLOAD_CANCEL), variant: 'secondary', onClick: props.onClose },
        {
          text: intl.string(t.AVATAR_UPLOAD_APPLY),
          variant: 'primary',
          disabled: !crop.layout,
          loading: isPending,
          onClick: () => void submit(),
        },
      ]}
    >
      <div className={styles.content}>
        <ImageCropper
          crop={crop}
          disabled={isPending}
          aria-label={intl.formatToPlainString(t.IMAGE_CROP_CONTROLS_GROUP_LABEL, { filename: file.name })}
        />
      </div>
    </Modal>
  );
};
