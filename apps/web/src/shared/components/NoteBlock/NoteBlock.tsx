import { clsx } from 'clsx';
import { CircleErrorIcon, CircleInformationIcon, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './NoteBlock.module.css';

interface NoteBlockProps {
  look?: 'info' | 'warning';
  children: ReactNode;
}

const ICONS = { info: CircleInformationIcon, warning: CircleErrorIcon };

/** A colored box with something to know. */
export const NoteBlock = ({ look = 'info', children }: NoteBlockProps) => {
  const Icon = ICONS[look];

  return (
    <div className={clsx(styles.note, styles[look])}>
      <Icon className={styles.icon} color="currentColor" />

      <Text variant="body-sm/medium" color="text-default" className={styles.text}>
        {children}
      </Text>
    </div>
  );
};
