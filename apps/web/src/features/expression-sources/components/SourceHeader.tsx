import { Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './SourceHeader.module.css';

interface SourceHeaderProps {
  image: ReactNode;
  name: string;
  description: ReactNode;

  /** Below the rest. */
  button?: ReactNode;
}

/** An emoji or a sticker, with where it can be used. */
export const SourceHeader = ({ image, name, description, button }: SourceHeaderProps) => (
  <div className={styles.header}>
    <div className={styles.row}>
      <div className={styles.image}>{image}</div>

      <div className={styles.texts}>
        <Text variant="body-md/semibold" className={styles.name} lineClamp={2}>
          {name}
        </Text>

        <Text variant="body-sm/normal" className={styles.description}>
          {description}
        </Text>
      </div>
    </div>

    {button && <div className={styles.button}>{button}</div>}
  </div>
);
