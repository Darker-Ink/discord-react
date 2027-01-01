import clsx from 'clsx';
import { Clickable, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './SourceTile.module.css';

interface SourceTileProps {
  name: string;

  /** What it looks like, as an address. Null shows an icon instead. */
  preview: string | null;

  /** Before the name. */
  icon: ReactNode;

  /** What a click does, shown while the mouse is on it. */
  action: string;

  isSelected?: boolean;
  onClick: () => void;
}

/** Something that can be shared. */
export const SourceTile = ({ name, preview, icon, action, isSelected = false, onClick }: SourceTileProps) => (
  <Clickable className={clsx(styles.source, isSelected && styles.selected)} onClick={onClick}>
    <div className={styles.frame}>
      <div className={styles.preview}>
        {preview ? (
          <img className={styles.image} src={preview} alt="" />
        ) : (
          <div className={styles.placeholder}>{icon}</div>
        )}

        <div className={styles.overlay}>
          <Text className={styles.action} variant="body-sm/medium" color="none">
            {action}
          </Text>
        </div>
      </div>
    </div>

    <div className={styles.nameLine}>
      {icon}

      <Text variant="body-sm/medium" className={styles.name}>
        {name}
      </Text>
    </div>
  </Clickable>
);
