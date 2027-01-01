import { intl } from '@discord/i18n';
import { clsx } from 'clsx';
import { Text } from 'discord-mana';
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { STANDING_LOOKS } from '@/features/settings/pages/account/lib/standingStates';
import styles from './AccountHealth.module.css';

const MIN_HEIGHT = 36;
const LAST = STANDING_LOOKS.length - 1;

interface AccountHealthProps {
  state: number;
}

/** A line with all the states on it. */
export const AccountHealth = ({ state }: AccountHealthProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(MIN_HEIGHT);

  // The states are on top of the line, so they don't make room for themselves.
  useLayoutEffect(() => {
    const measure = () => {
      const states = [...(ref.current?.children ?? [])] as HTMLElement[];

      setHeight(Math.max(MIN_HEIGHT, ...states.map(({ offsetHeight }) => offsetHeight)));
    };

    measure();
    window.addEventListener('resize', measure);

    return () => window.removeEventListener('resize', measure);
  }, []);

  return (
    <div ref={ref} className={styles.health} style={{ height }}>
      <div className={styles.line} />

      {STANDING_LOOKS.map(([value, { name, icon: Icon, color }], index) => (
        <div
          key={value}
          className={clsx(styles.state, index === 0 && styles.first, index === LAST && styles.last)}
          style={{ '--place': `${(index / LAST) * 100}%` } as CSSProperties}
        >
          {value === state ? (
            <Icon className={styles.marker} color={color} />
          ) : (
            <div className={clsx(styles.marker, styles.other)}>
              <div className={styles.dot} />
            </div>
          )}

          {intl.format(name, {
            hook: (text) => (
              <Text key="name" className={styles.name} variant="body-sm/normal" color="text-default">
                {text}
              </Text>
            ),
          })}
        </div>
      ))}
    </div>
  );
};
