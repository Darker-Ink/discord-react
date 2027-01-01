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
  const { submit, isPending } = useSubmit(async () => onCrop(await crop.exportImage()), props.onClose);

  /** A moving image takes a while. Cancel only stops that the first time. */
  const cancel = () => {
    if (!crop.cancelExport()) {
      props.onClose();
    }
  };

  return (
    <Modal
      {...props}
      size="md"
      title={intl.string(t.AVATAR_UPLOAD_EDIT_MEDIA)}
      actionBarInput={<TextButton text={intl.string(t.RESET)} disabled={!crop.isEdited} onClick={crop.reset} />}
      actions={[
        { text: intl.string(t.AVATAR_UPLOAD_CANCEL), variant: 'secondary', onClick: cancel },
        {
          text: intl.string(t.AVATAR_UPLOAD_APPLY),
          variant: 'primary',
          disabled: crop.hasFailed || isPending,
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
