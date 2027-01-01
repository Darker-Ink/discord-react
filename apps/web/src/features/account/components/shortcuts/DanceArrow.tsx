import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { Clickable } from 'discord-mana';
import styles from './DanceArrow.module.css';

const LIT_TIME = 500;

export type Direction = 'left' | 'down' | 'up' | 'right';

interface DanceArrowProps {
  direction: Direction;
  isPressed: boolean;
}

export const DanceArrow = ({ direction, isPressed }: DanceArrowProps) => {
  const [isLit, setIsLit] = useState(false);

  useEffect(() => {
    if (!isLit) {
      return;
    }

    const timer = setTimeout(() => setIsLit(false), LIT_TIME);

    return () => clearTimeout(timer);
  }, [isLit]);

  return (
    <Clickable
      className={clsx(styles.arrow, styles[direction], { [styles.lit]: isPressed || isLit })}
      aria-label={direction}
      onClick={() => setIsLit(true)}
    />
  );
};
