import { BoostTier1SimpleIcon, BoostTier2SimpleIcon, BoostTier3SimpleIcon, FlowerStarIcon } from 'discord-mana';
import { getLevelName } from '@/features/boosts/lib/levelName';
import styles from './LevelPill.module.css';

const GEMS = [BoostTier1SimpleIcon, BoostTier1SimpleIcon, BoostTier2SimpleIcon, BoostTier3SimpleIcon];

export const LevelPill = ({ level }: { level: number }) => {
  const Gem = GEMS[level] ?? BoostTier1SimpleIcon;

  return (
    <div className={styles.pill}>
      <div className={styles.star}>
        <FlowerStarIcon width={16} height={16} />

        <div className={styles.gem}>
          <Gem className={styles.gemIcon} color="currentColor" />
        </div>
      </div>

      {getLevelName(level)}
    </div>
  );
};
