import { LockIcon } from '@discord-mana/icons';
import styles from './NitroDivider.module.css';

export const NITRO_DIVIDER_HEIGHT = 41;
export const NITRO_END_HEIGHT = 33;

/** Between the emoji that can be picked and the servers whose emoji need Nitro. */
export const NitroDivider = () => (
  <div className={styles.divider}>
    <div className={styles.above} />

    <div className={styles.line}>
      <div className={styles.border} />

      <div className={styles.lock}>
        <LockIcon size="xs" color="var(--icon-strong)" />
      </div>

      <div className={styles.border} />
    </div>

    <div className={styles.below} />
  </div>
);

NitroDivider.displayName = 'NitroDivider';

/** After the last server whose emoji need Nitro. */
export const NitroEnd = () => <div className={styles.end} />;

NitroEnd.displayName = 'NitroEnd';
