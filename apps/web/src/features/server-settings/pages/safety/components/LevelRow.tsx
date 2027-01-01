import { clsx } from 'clsx';
import { Clickable, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './LevelRow.module.css';

/** Of the line at its side. */
export type LevelColor = 'accent' | 'green' | 'yellow' | 'orange' | 'red';

interface LevelRowProps {
  title: string;
  description: string;
  color?: LevelColor;
  isSelected?: boolean;
  isDisabled?: boolean;
  trailing: ReactNode;
  onClick: () => void;
}

export const LevelRow = ({ title, description, color, isSelected, isDisabled, trailing, onClick }: LevelRowProps) => (
  <Clickable
    className={clsx(styles.row, color && styles[color], isSelected && styles.selected, isDisabled && styles.disabled)}
    onClick={isDisabled ? undefined : onClick}
  >
    <div className={styles.content}>
      <div className={styles.text}>
        <Text variant="body-sm/medium" color="interactive-text-active">
          {title}
        </Text>

        <Text variant="body-sm/normal" color="interactive-text-default">
          {description}
        </Text>
      </div>

      <div>{trailing}</div>
    </div>
  </Clickable>
);
