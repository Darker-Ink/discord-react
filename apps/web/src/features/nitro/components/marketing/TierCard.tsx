import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import basicTitle from '@/features/nitro/assets/basic-title.svg';
import basicWumpus from '@/features/nitro/assets/basic-wumpus.svg';
import nitroTitle from '@/features/nitro/assets/nitro-title.svg';
import nitroWumpus from '@/features/nitro/assets/nitro-wumpus.svg';
import { MonthPrice } from '@/features/nitro/components/MonthPrice';
import { PerkList } from '@/features/nitro/components/PerkList';
import type { Tier } from '@/features/nitro/hooks/usePlanPrice';
import { GetNitroButton } from './GetNitroButton';
import styles from './TierCard.module.css';

const TIERS = {
  basic: { name: t.PREMIUM_TIER_0, title: basicTitle, picture: basicWumpus, alt: t.PREMIUM_TIER_0_WUMPUS_ALT },
  nitro: { name: t.PREMIUM_TIER_2, title: nitroTitle, picture: nitroWumpus, alt: t.PREMIUM_TIER_2_WUMPUS_ALT },
};

/** What one kind of Nitro has and costs. */
export const TierCard = ({ tier }: { tier: Tier }) => {
  const { name, title, picture, alt } = TIERS[tier];

  return (
    <div className={clsx(styles.card, styles[tier])}>
      <img className={styles.picture} src={picture} alt={intl.string(alt)} />

      <div>
        <img
          className={clsx(styles.title, tier === 'nitro' && styles.nitroTitle)}
          src={title}
          alt={intl.string(name)}
        />

        <MonthPrice tier={tier} />
        <PerkList tier={tier} />
      </div>

      <GetNitroButton isBasic={tier === 'basic'} className={styles.button} />
    </div>
  );
};
