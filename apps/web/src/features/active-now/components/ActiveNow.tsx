import { intl, t } from '@discord/i18n';
import { Heading, ScrollerThin, Text } from 'discord-mana';
import { useId } from 'react';
import { useParties } from '@/features/active-now/hooks/useParties';
import styles from './ActiveNow.module.css';
import { PartyCard } from './PartyCard';

const NothingActive = () => (
  <div className={styles.empty}>
    <Heading variant="heading-sm/semibold" className={styles.emptyTitle}>
      {intl.string(t.ACTIVITY_FEED_NONE_PLAYING_HEADER)}
    </Heading>

    <Text variant="body-sm/normal" color="none" className={styles.emptyText}>
      {intl.string(t.ACTIVITY_FEED_NONE_PLAYING_BODY)}
    </Text>
  </div>
);

/** What friends are playing, and the voice channels they're in. */
export const ActiveNow = () => {
  const titleId = useId();
  const parties = useParties();

  return (
    <div className={styles.column}>
      <aside className={styles.activity} aria-labelledby={titleId}>
        <ScrollerThin className={styles.scroller} scrollbarGutter="both-edges" disableFocusRingScope>
          <Heading id={titleId} variant="heading-lg/semibold" className={styles.title}>
            {intl.string(t.GAME_FEED_CURRENT_HEADER_TITLE)}
          </Heading>

          {parties.length > 0 ? parties.map((party) => <PartyCard key={party.id} party={party} />) : <NothingActive />}
        </ScrollerThin>
      </aside>
    </div>
  );
};
