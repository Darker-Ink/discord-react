import { intl, t } from '@discord/i18n';
import { Button, Tooltip } from 'discord-mana';
import { useState } from 'react';
import { useCameraPreview } from '@/features/direct-calls';
import { useDevices } from '@/features/voice';
import styles from './CameraTest.module.css';

const CameraPicture = () => {
  const ref = useCameraPreview();

  return <video ref={ref} className={styles.picture} autoPlay playsInline muted />;
};

/** Shows what the camera sees, once the user wants to. */
export const CameraTest = () => {
  const [isOn, setOn] = useState(false);
  const isUnavailable = useDevices('camera').selected.isDisabled ?? false;

  return (
    <div className={styles.box}>
      {isOn ? (
        <CameraPicture />
      ) : (
        <Tooltip text={isUnavailable ? intl.string(t.CAMERA_UNAVAILABLE) : null}>
          <Button text={intl.string(t.TEST_VIDEO)} disabled={isUnavailable} onClick={() => setOn(true)} />
        </Tooltip>
      )}
    </div>
  );
};
