import { intl, t } from '@discord/i18n';
import { PlanComparison } from '@/features/nitro/components/comparison/PlanComparison';
import { GiveNitroCard } from './GiveNitroCard';
import { OwnNitroCard } from './OwnNitroCard';
import styles from './OwnNitro.module.css';

/** The page of someone who has Nitro. */
export const OwnNitro = () => (
  <div className={styles.page}>
    <OwnNitroCard />
    <GiveNitroCard />
    <PlanComparison title={intl.string(t.PREMIUM_COMPARISON_TABLE_WHAT_YOU_HAVE_GOT_TITLE)} isOwned />
  </div>
);
