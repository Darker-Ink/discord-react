import { intl, t } from '@discord/i18n';
import { useRef } from 'react';
import pageEnd from '@/features/nitro/assets/page-end.svg';
import { PlanComparison } from '@/features/nitro/components/comparison/PlanComparison';
import { useIsInView } from '@/features/nitro/hooks/useIsInView';
import { FloatingOffer } from './FloatingOffer';
import { NitroHero } from './NitroHero';
import { PerkCards } from './PerkCards';
import { TierCard } from './TierCard';
import styles from './NitroOffer.module.css';

/** What Nitro is, for someone who doesn't have it. Every button goes to Discord's page. */
export const NitroOffer = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const tiersRef = useRef<HTMLDivElement>(null);

  const isHeroInView = useIsInView(heroRef);
  const areTiersInView = useIsInView(tiersRef);

  return (
    <div className={styles.page}>
      <div ref={heroRef} className={styles.hero}>
        <NitroHero />
      </div>

      <div ref={tiersRef} className={styles.tiers}>
        <TierCard tier="basic" />
        <TierCard tier="nitro" />
      </div>

      <PerkCards />
      <PlanComparison title={intl.string(t.PREMIUM_TIER_0_DESKTOP_MARKETING_COMPARISON_TABLE_TITLE)} />
      <FloatingOffer isShown={!isHeroInView && !areTiersInView} />
      <img className={styles.end} src={pageEnd} width={112} height={85} alt="" />
    </div>
  );
};
