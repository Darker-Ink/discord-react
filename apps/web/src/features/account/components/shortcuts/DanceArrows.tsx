import { useEffect, useState } from 'react';
import { DanceArrow, type Direction } from './DanceArrow';
import styles from './DanceArrows.module.css';

const DIRECTIONS: Direction[] = ['left', 'down', 'up', 'right'];

const KEYS: Record<string, Direction> = {
  ArrowLeft: 'left',
  ArrowDown: 'down',
  ArrowUp: 'up',
  ArrowRight: 'right',
};

/** Just for fun: they light up when you press the arrow keys, like on a dance mat. */
export const DanceArrows = () => {
  const [pressed, setPressed] = useState<Direction[]>([]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const direction = KEYS[event.key];

      if (!direction) {
        return;
      }

      event.preventDefault();

      setPressed((directions) => {
        const others = directions.filter((other) => other !== direction);

        return event.type === 'keydown' ? [...others, direction] : others;
      });
    };

    window.addEventListener('keydown', handleKey);
    window.addEventListener('keyup', handleKey);

    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('keyup', handleKey);
    };
  }, []);

  return (
    <div className={styles.arrows}>
      {DIRECTIONS.map((direction) => (
        <DanceArrow key={direction} direction={direction} isPressed={pressed.includes(direction)} />
      ))}
    </div>
  );
};
