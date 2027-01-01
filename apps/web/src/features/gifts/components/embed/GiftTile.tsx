import { Heading } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './GiftTile.module.css';

interface GiftTileProps {
  title: ReactNode;
  text?: ReactNode;
  picture?: ReactNode;
  children?: ReactNode;
}

/** A card under a message for a gift. It's wide when there's enough space. */
export const GiftTile = ({ title, text, picture, children }: GiftTileProps) => (
  <div className={styles.container}>
    <div className={styles.tile}>
      {picture && <div className={styles.picture}>{picture}</div>}

      <div className={styles.details}>
        <Heading variant="heading-lg/semibold" className={styles.title}>
          {title}
        </Heading>

        <div className={styles.text}>{text}</div>
        <div className={styles.actions}>{children}</div>
      </div>
    </div>
  </div>
);
