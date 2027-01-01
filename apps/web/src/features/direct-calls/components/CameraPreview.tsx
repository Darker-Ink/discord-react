import { Spinner } from 'discord-mana';
import { useCameraPreview } from '@/features/direct-calls/hooks/useCameraPreview';
import styles from './CameraPreview.module.css';

/** What others would see, behind everything else in the window. */
export const CameraPreview = () => {
  const ref = useCameraPreview();

  return (
    <div className={styles.preview}>
      <Spinner />
      <video ref={ref} className={styles.video} autoPlay playsInline muted />
    </div>
  );
};
