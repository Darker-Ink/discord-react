import { intl, t } from '@discord/i18n';
import pageEnd from '@/features/nitro/assets/page-end.svg';
import { PlanComparison } from '@/features/nitro/components/comparison/PlanComparison';
import { NitroHero } from './NitroHero';
import { PerkCards } from './PerkCards';
import { TierCard } from './TierCard';
import styles from './NitroOffer.module.css';

/** What Nitro is, for someone who doesn't have it. Every button goes to Discord's page. */
export const NitroOffer = () => (
  <div className={styles.page}>
    <NitroHero />

    <div className={styles.tiers}>
      <TierCard tier="basic" />
      <TierCard tier="nitro" />
    </div>

    <PerkCards />
    <PlanComparison title={intl.string(t.PREMIUM_TIER_0_DESKTOP_MARKETING_COMPARISON_TABLE_TITLE)} />
    <img className={styles.end} src={pageEnd} width={112} height={85} alt="" />
  </div>
);
