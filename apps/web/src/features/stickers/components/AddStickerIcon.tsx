import { PlusSmallIcon } from 'discord-mana';
import styles from './AddStickerIcon.module.css';

/** `size` is of the circle, in pixels. */
export const AddStickerIcon = ({ size }: { size: number }) => (
  <div className={styles.circle} style={{ width: size, height: size }}>
    <PlusSmallIcon size="custom" width={size / 2} height={size / 2} color="currentColor" />
  </div>
);
