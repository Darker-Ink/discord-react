import { PaymentGateway, PaymentTag, type ReceiptPayment } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { clsx } from 'clsx';
import { OrbsIcon, Text } from 'discord-mana';
import { Price } from '@/features/billing/components/Price';
import { PaymentSourceLabel } from '@/features/billing/components/sources/PaymentSourceLabel';
import styles from './PaymentLabel.module.css';

const TAGS: Record<number, PlainMessage> = {
  [PaymentTag.Reversed]: t.BILLING_TAG_REVERSED,
  [PaymentTag.PartiallyRefunded]: t.BILLING_TAG_PARTIALLY_REFUNDED,
  [PaymentTag.Refunded]: t.BILLING_TAG_REFUNDED,
};

interface PaymentLabelProps {
  payment: ReceiptPayment;

  /** For when it was paid in more than one way. */
  hasAmount: boolean;
}

/** How something was paid. */
export const PaymentLabel = ({ payment, hasAmount }: PaymentLabelProps) => {
  const { payment_gateway: gateway, payment_source: source, tag, amount, currency } = payment;

  const label =
    gateway === PaymentGateway.VirtualCurrency ? (
      <div className={styles.orbs}>
        <OrbsIcon size="sm" color="currentColor" />
        <Text variant="body-md/semibold">{intl.string(t.VIRTUAL_CURRENCY_ORBS)}</Text>
      </div>
    ) : (
      source && <PaymentSourceLabel source={source} />
    );

  if (!hasAmount) {
    return label;
  }

  return (
    <div className={styles.payment}>
      {label}

      <div className={styles.amount}>
        {tag && TAGS[tag] && (
          <Text
            tag="span"
            variant="footnote/semibold"
            color="none"
            className={clsx(styles.tag, tag === PaymentTag.Reversed && styles.critical)}
          >
            {intl.string(TAGS[tag])}
          </Text>
        )}

        <Text variant="body-md/normal" color="text-subtle">
          <Price amount={amount} currency={currency} />
        </Text>
      </div>
    </div>
  );
};
