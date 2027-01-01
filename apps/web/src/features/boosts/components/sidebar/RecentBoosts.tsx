import { intl, t } from '@discord/i18n';
import { Heading, ScrollerThin } from 'discord-mana';
import { useRecentBoosts } from '@/features/boosts/hooks/useRecentBoosts';
import { RecentBoost } from './RecentBoost';
import styles from './RecentBoosts.module.css';

/** Who started and stopped boosting the server. */
export const RecentBoosts = ({ guildId }: { guildId: string }) => {
  const boosts = useRecentBoosts(guildId);

  if (boosts.length === 0) {
    return null;
  }

  return (
    <>
      <Heading className={styles.title} variant="heading-sm/semibold" color="text-strong">
        {intl.string(t.RECENT_ACTIVITY)}
      </Heading>

      <ScrollerThin className={styles.boosts} fade>
        {boosts.map(({ boost, phase }) => (
          <RecentBoost key={boost.id} boost={boost} phase={phase} />
        ))}
      </ScrollerThin>
    </>
  );
};
