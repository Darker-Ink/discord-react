import { useCameraPreview } from '@/features/voice/hooks/useCameraPreview';
import styles from './CameraPicture.module.css';

/** What the chosen camera sees, for the preview. */
export const CameraPicture = () => {
  const ref = useCameraPreview();

  return (
    <div className={styles.frame}>
      <video ref={ref} className={styles.video} autoPlay playsInline muted />
    </div>
  );
};
