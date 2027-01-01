import type { LevelPowerup } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ScrollerThin } from 'discord-mana';
import { LevelCard } from '@/features/boosts/components/cards/LevelCard';
import { useGuildBoosts } from '@/features/boosts/hooks/useGuildBoosts';
import { useSideScroll } from '@/features/boosts/hooks/useSideScroll';
import styles from './LevelSection.module.css';
import { PowerupSection } from './PowerupSection';

/** The levels next to each other, with one line through them. They scroll to the side when there's no room. */
export const LevelSection = ({ guildId }: { guildId: string }) => {
  const { catalog } = useGuildBoosts(guildId);
  const { scrollerRef, hasMoreBefore, hasMoreAfter } = useSideScroll();
  const levels = catalog.filter((powerup): powerup is LevelPowerup => powerup.type === 'level');
  const title = intl.string(t.SKILL_TREES_OVERVIEW_LEVELS_TITLE);

  return (
    <PowerupSection title={title} description={intl.string(t.SKILL_TREES_OVERVIEW_LEVELS_DESCRIPTION)}>
      <div className={clsx(styles.frame, { [styles.before]: hasMoreBefore, [styles.after]: hasMoreAfter })}>
        <ScrollerThin
          ref={scrollerRef}
          className={styles.levels}
          orientation="auto"
          scrollbarGutter={false}
          fade
          disableFocusRingScope
          role="region"
          aria-label={title}
          tabIndex={0}
        >
          {levels.map((powerup, index) => (
            <div key={powerup.skuId} className={styles.level} role="group" aria-label={powerup.title}>
              <LevelCard guildId={guildId} powerup={powerup} index={index} next={levels[index + 1]} />
            </div>
          ))}
        </ScrollerThin>
      </div>
    </PowerupSection>
  );
};
