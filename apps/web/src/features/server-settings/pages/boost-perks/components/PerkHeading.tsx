import { intl, type PlainMessage } from '@discord/i18n';
import { Heading } from 'discord-mana';
import { UnlockMark } from '@/features/boosts';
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
export const PerkHeading = ({ title, ...mark }: PerkHeadingProps) => (
  <Heading className={styles.heading} variant="heading-sm/medium" color="text-strong">
    {intl.string(title)}
    <UnlockMark {...mark} />
  </Heading>
);
