import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { ArrowLargeDownIcon, ArrowLargeLeftIcon, ArrowLargeRightIcon, ArrowLargeUpIcon } from 'discord-mana';
import styles from './DanceArrows.module.css';

const ARROWS = [
  { key: 'ArrowLeft', Icon: ArrowLargeLeftIcon, color: styles.left },
  { key: 'ArrowDown', Icon: ArrowLargeDownIcon, color: styles.down },
  { key: 'ArrowUp', Icon: ArrowLargeUpIcon, color: styles.up },
  { key: 'ArrowRight', Icon: ArrowLargeRightIcon, color: styles.right },
];

/** Just for fun: they light up when you press the arrow keys, like on a dance mat. */
export const DanceArrows = () => {
  const [pressedKeys, setPressedKeys] = useState<string[]>([]);

  useEffect(() => {
    const press = ({ key }: KeyboardEvent) => setPressedKeys((keys) => (keys.includes(key) ? keys : [...keys, key]));
    const release = ({ key }: KeyboardEvent) => setPressedKeys((keys) => keys.filter((other) => other !== key));

    window.addEventListener('keydown', press);
    window.addEventListener('keyup', release);

    return () => {
      window.removeEventListener('keydown', press);
      window.removeEventListener('keyup', release);
    };
  }, []);

  return (
    <div className={styles.arrows} aria-hidden>
      {ARROWS.map(({ key, Icon, color }) => (
        <span key={key} className={clsx(styles.arrow, color, { [styles.pressed]: pressedKeys.includes(key) })}>
          <Icon size="custom" width={36} height={36} color="currentColor" />
        </span>
      ))}
    </div>
  );
};
