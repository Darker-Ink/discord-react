import { intl, t } from '@discord/i18n';
import { Heading } from 'discord-mana';
import { usePlanPrice, type Tier } from '@/features/nitro/hooks/usePlanPrice';
import styles from './MonthPrice.module.css';

/** "$9.99 / month" */
export const MonthPrice = ({ tier }: { tier: Tier }) => {
  const price = usePlanPrice(tier);

  return (
    <Heading variant="heading-sm/medium" color="text-overlay-light" className={styles.price}>
      {price && (
        <>
          <span className={styles.amount}>{price}</span>
          {' / '}
          {intl.string(t.PREMIUM_SUBSCRIPTION_INTERVAL_MONTH)}
        </>
      )}
    </Heading>
  );
};
