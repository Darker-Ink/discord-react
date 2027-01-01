import { intl, t } from '@discord/i18n';
import { BoostGemIcon, HeaderBar, ScrollerThin } from 'discord-mana';
import { useEffect } from 'react';
import { BecomeBooster } from '@/features/boosts/components/sidebar/BecomeBooster';
import { BoostCounts } from '@/features/boosts/components/sidebar/BoostCounts';
import { BoostNotices } from '@/features/boosts/components/sidebar/BoostNotices';
import { RecentBoosts } from '@/features/boosts/components/sidebar/RecentBoosts';
import { useGuildBoosts } from '@/features/boosts/hooks/useGuildBoosts';
import { useLinkedPowerup } from '@/features/boosts/hooks/useLinkedPowerup';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { client } from '@/shared/lib/client';
import styles from './BoostsScreen.module.css';
import { LevelSection } from './LevelSection';
import { PerkSection } from './PerkSection';

/** What a server can get for its boosts, and how many it has. */
export const BoostsScreen = ({ guildId }: { guildId: string }) => {
  const { guild, hasCatalog, canManage } = useGuildBoosts(guildId);
  const title = intl.string(t.SKILL_TREES_CHANNEL_SIDBAR_HEADER);

  usePageTitle({ location: title, subsection: guild?.name });
  useLinkedPowerup(guildId);

  useEffect(() => {
    void client.boosts.loadCatalog(guildId, { force: true });
    void client.boosts.loadEntitlements(guildId, { force: true });
  }, [guildId]);

  if (!hasCatalog) {
    return null;
  }

  return (
    <main className={styles.screen} aria-label={title}>
      <HeaderBar keepToastsBelow>
        <HeaderBar.ChannelIcon icon={BoostGemIcon} aria-hidden />
        <HeaderBar.Title>{title}</HeaderBar.Title>
      </HeaderBar>

      <div className={styles.columns}>
        <ScrollerThin className={styles.content} fade>
          <LevelSection guildId={guildId} />
          <PerkSection guildId={guildId} />
        </ScrollerThin>

        <div className={styles.sidebar}>
          {canManage ? (
            <>
              <BoostCounts guildId={guildId} />
              <BoostNotices guildId={guildId} />
            </>
          ) : (
            <BecomeBooster guildId={guildId} />
          )}

          <RecentBoosts guildId={guildId} />
        </div>
      </div>
    </main>
  );
};
