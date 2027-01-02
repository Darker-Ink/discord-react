import { intl, t } from '@discord/i18n';
import { Checkbox, Modal, Text, type ModalRenderProps } from 'discord-mana';
import { useState } from 'react';
import { useIsDeviceAllowed } from '@/features/voice/hooks/useIsDeviceAllowed';
import { useAccountSetting } from '@/shared/hooks/useAccountSetting';
import { client } from '@/shared/lib/client';
import { CameraPicture } from './CameraPicture';
import styles from './CameraPreviewModal.module.css';
import { CameraSelect } from './DeviceSelects';

/** What others would see, before the user turns their camera on. */
export const CameraPreviewModal = (modalProps: ModalRenderProps) => {
  const isAllowed = useIsDeviceAllowed('camera');
  const [attempt, setAttempt] = useState(0);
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
        <CameraPicture key={attempt} />

        {!isAllowed && (
          <Text className={styles.note} variant="body-sm/normal" color="interactive-text-default">
            {intl.format(t.CAMERA_PREVIEW_NEEDS_ACCESS, { onEnableClick: () => setAttempt(attempt + 1) })}
          </Text>
        )}

        <CameraSelect isLabelHidden />
      </div>
    </Modal>
  );
};
