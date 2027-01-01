import { intl, t, type PlainMessage } from '@discord/i18n';
import { BoostGemIcon, Clickable, Heading, Text, Tooltip } from 'discord-mana';
import { useUnlock } from '@/features/boosts';
import styles from './PerkHeading.module.css';

interface PerkHeadingProps {
  guildId: string;
  title: PlainMessage;
  isUnlocked: boolean;

  /** What unlocks it, from `PowerupSku`. */
  skuId: string;

  /** Like "LVL 2". */
  level: PlainMessage;
}

/** The name of a perk, with the level it needs or that it's unlocked. */
export const PerkHeading = ({ guildId, title, isUnlocked, skuId, level }: PerkHeadingProps) => {
  const unlock = useUnlock(guildId, skuId);

  const mark = (
    <Tooltip position="left" text={intl.string(isUnlocked ? t.PREMIUM_GUILD_INCLUDED : t.CLICK_TO_LEARN_MORE)}>
      <div className={styles.mark}>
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

  return (
    <Heading className={styles.heading} variant="heading-sm/medium" color="text-strong">
      {intl.string(title)}
      {isUnlocked ? mark : <Clickable onClick={unlock}>{mark}</Clickable>}
    </Heading>
  );
};
