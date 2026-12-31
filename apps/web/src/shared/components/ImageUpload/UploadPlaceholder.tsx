import { CameraIcon, PlusSmallIcon, tokens } from 'discord-mana';
import styles from './UploadPlaceholder.module.css';

/** A dashed circle with a camera and a plus in the corner. */
export const UploadPlaceholder = () => (
  <>
    <svg className={styles.outline} viewBox="0 0 80 80" fill="none" aria-hidden>
      <circle cx="40" cy="40" r="39" pathLength="32" />
    </svg>

    <CameraIcon className={styles.camera} size="md" color="currentColor" />

    <span className={styles.plus}>
      <PlusSmallIcon size="custom" width={20} height={20} color={tokens.colors.WHITE} />
    </span>
  </>
);
