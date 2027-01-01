import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { BoostGemIcon, Heading, Text } from 'discord-mana';
import { useGuildBoosts } from '@/features/boosts/hooks/useGuildBoosts';
import { helpArticle } from '@/shared/lib/helpArticle';
import { BoostServerButton } from './BoostServerButton';
import styles from './BoostCounts.module.css';

interface CountProps {
  count: number;
  label: string;

  /** The ones that can still be used. */
  isMain?: boolean;
}

const Count = ({ count, label, isMain = false }: CountProps) => (
  <div className={styles.count} role="img" aria-label={`${count}, ${label}`}>
    <div className={styles.number} aria-hidden>
      <BoostGemIcon size="sm" color={isMain ? 'var(--guild-boosting-pink-refresh)' : 'var(--text-muted)'} />

      <Heading variant="body-lg/semibold" color={isMain ? 'text-strong' : 'text-muted'}>
        {count}
      </Heading>
    </div>

    <Text aria-hidden variant="body-sm/normal" color="text-muted">
      {label}
    </Text>
  </div>
);

/** How many boosts the server has, for those who can use them. */
export const BoostCounts = ({ guildId }: { guildId: string }) => {
  const { counts } = useGuildBoosts(guildId);

  return (
    <div className={styles.section}>
      <div className={styles.header}>
        <Text tag="div" variant="heading-sm/semibold" color="text-strong">
          {intl.string(t.SKILL_TREES_BOOST_HEADER)}
        </Text>

        <Text variant="body-sm/medium">
          {intl.format(t.SKILL_TREES_LEARN_MORE, { helpDeskArticle: helpArticle(HelpArticle.ServerBoosts) })}
        </Text>
      </div>

      <div className={styles.counts}>
        <Count isMain count={counts.available} label={intl.string(t.SKILL_TREES_BOOST_AVAILABLE)} />
        <Count count={counts.spent} label={intl.string(t.SKILL_TREES_BOOST_SPENT)} />
        <Count count={counts.total} label={intl.string(t.SKILL_TREES_BOOST_TOTAL)} />
      </div>

      <BoostServerButton guildId={guildId} />
    </div>
  );
};
