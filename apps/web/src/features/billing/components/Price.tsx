import { intl, t } from '@discord/i18n';
import { OrbsIcon } from 'discord-mana';
import { formatPrice } from '@/features/billing/lib/formatPrice';
import styles from './Price.module.css';

const ORBS = 'discord_orb';

interface PriceProps {
  amount: number;
  currency: string;
}

export const Price = ({ amount, currency }: PriceProps) =>
  currency === ORBS ? (
    <span className={styles.orbs}>
      <OrbsIcon size="xs" color="currentColor" />
      {intl.formatToPlainString(t.NUMBERS_ONLY, { count: amount })}
    </span>
  ) : (
    formatPrice(amount, currency)
  );
