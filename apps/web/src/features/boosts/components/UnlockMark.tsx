import { intl, t, type PlainMessage } from '@discord/i18n';
import { clsx } from 'clsx';
import { BoostGemIcon, Clickable, Text, Tooltip } from 'discord-mana';
import { useUnlock } from '@/features/boosts/hooks/useUnlock';
import styles from './UnlockMark.module.css';

interface UnlockMarkProps {
  guildId: string;
  isUnlocked: boolean;

  /** What unlocks it, from `PowerupSku`. */
  skuId: string;

  /** Like "LVL 2". */
  level: PlainMessage;

  className?: string;
}

/** Next to the name of something that needs boosts: the level for it, or that it's unlocked. */
export const UnlockMark = ({ guildId, isUnlocked, skuId, level, className }: UnlockMarkProps) => {
  const unlock = useUnlock(guildId, skuId);

  const mark = (
    <Tooltip position="left" text={intl.string(isUnlocked ? t.PREMIUM_GUILD_INCLUDED : t.CLICK_TO_LEARN_MORE)}>
      <div className={clsx(styles.mark, className)}>
        <BoostGemIcon
          className={styles.icon}
          size="custom"
          width={14}
          height={14}
          color={isUnlocked ? 'var(--guild-boosting-pink)' : 'currentColor'}
        />

        <Text className={styles.level} variant="body-sm/medium">
          {intl.string(isUnlocked ? t.PREMIUM_GUILD_TIER_UNLOCKED : level)}
        </Text>
      </div>
    </Tooltip>
  );

  return isUnlocked ? mark : <Clickable onClick={unlock}>{mark}</Clickable>;
};
