import clsx from 'clsx';
import { Dialog } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './SourceFrame.module.css';

interface SourceFrameProps {
  /** What it's about. */
  name: string;

  /** Wider, whatever is in it. */
  isWide?: boolean;

  children: ReactNode;
}

/** The box of the popouts about emojis and stickers. */
export const SourceFrame = ({ name, isWide = false, children }: SourceFrameProps) => (
  <Dialog aria-label={name}>
    <div className={clsx(styles.frame, styles.content, isWide && styles.wide)}>{children}</div>
  </Dialog>
);

interface SourceLoaderProps {
  /** Leaves out the box, where there's one already. */
  isBare?: boolean;
}

export const SourceLoader = ({ isBare = false }: SourceLoaderProps) => (
  <div className={clsx(styles.loader, !isBare && styles.frame)}>
    <div className={styles.placeholder}>
      <div className={styles.shimmer} />
    </div>
  </div>
);
