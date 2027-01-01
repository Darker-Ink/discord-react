import type { LevelPowerup } from '@discord/core';
import clsx from 'clsx';
import { Text } from 'discord-mana';
import { getLevelPerks } from '@/features/boosts/lib/levelPerks';
import styles from './LevelPerkList.module.css';

interface LevelPerkListProps {
  powerup: LevelPowerup;

  /** In a box of its own, for when they're about to go. */
  isBoxed?: boolean;
}

/** Everything that a level adds, in two columns. */
export const LevelPerkList = ({ powerup, isBoxed = false }: LevelPerkListProps) => (
  <div className={clsx(styles.perks, isBoxed && styles.boxed)}>
    {getLevelPerks(powerup).map(({ Icon, text }) => (
      <div key={text} className={styles.perk}>
        <Icon className={styles.icon} color={isBoxed ? 'currentColor' : 'var(--text-subtle)'} />

        <Text
          className={styles.text}
          variant={isBoxed ? 'body-sm/medium' : 'body-sm/normal'}
          color={isBoxed ? 'text-default' : undefined}
        >
          {text}
        </Text>
      </div>
    ))}
  </div>
);
