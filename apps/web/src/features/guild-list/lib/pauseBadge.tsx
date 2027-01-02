import { PauseIcon, type BlobMaskProps } from 'discord-mana';
import styles from './pauseBadge.module.css';

/** Props for the BlobMask of a server that nobody can join at the moment. */
export const PAUSE_BADGE: Pick<BlobMaskProps, 'lowerBadge'> = {
  lowerBadge: (
    <div className={styles.badge}>
      <PauseIcon size="custom" width={10} height={10} color="currentColor" />
    </div>
  ),
};
