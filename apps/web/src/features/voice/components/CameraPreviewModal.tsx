import { intl, t } from '@discord/i18n';
import { Checkbox, Modal, type ModalRenderProps } from 'discord-mana';
import { useCameraPreview } from '@/features/voice/hooks/useCameraPreview';
import { useAccountSetting } from '@/shared/hooks/useAccountSetting';
import { client } from '@/shared/lib/client';
import styles from './CameraPreviewModal.module.css';
import { CameraSelect } from './DeviceSelects';

/** What others would see, before the user turns their camera on. */
export const CameraPreviewModal = (modalProps: ModalRenderProps) => {
  const ref = useCameraPreview();
  const isAlwaysShown = useAccountSetting('alwaysPreviewVideo');

  return (
    <Modal
      {...modalProps}
      title={intl.string(t.CAMERA_PREVIEW_MODAL_HEADER)}
      actionBarInput={
        <Checkbox
          label={intl.string(t.CAMERA_PREVIEW_ALWAYS_PREVIEW)}
          labelType="secondary"
          checked={isAlwaysShown}
          onChange={(isChecked) => client.settings.set('alwaysPreviewVideo', isChecked)}
        />
      }
      actions={[
        {
          text: intl.string(t.CAMERA_ON),
          variant: 'primary',

          onClick: () => {
            client.voice.setSelfVideo(true);
            modalProps.onClose();
          },
        },
      ]}
    >
      <div className={styles.content}>
        <video ref={ref} className={styles.camera} autoPlay playsInline muted />
        <CameraSelect isLabelHidden />
      </div>
    </Modal>
  );
};
