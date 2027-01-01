import type { PaymentSource } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Text } from 'discord-mana';
import { getPaymentSourceDetail, getPaymentSourceName } from '@/features/billing/lib/paymentSourceText';
import styles from './PaymentSourceLabel.module.css';
import { PaymentTypeIcon } from './PaymentTypeIcon';

interface PaymentSourceLabelProps {
  source: PaymentSource;
  isDefault?: boolean;
  isForSubscription?: boolean;
  hasDetail?: boolean;
}

interface TagProps {
  className: string;
  text: string;
}

const Tag = ({ className, text }: TagProps) => (
  <Text variant="body-xs/semibold" color="none" className={clsx(styles.tag, className)}>
    {text}
  </Text>
);

/** A way to pay, with its logo. */
export const PaymentSourceLabel = ({
  source,
  isDefault = false,
  isForSubscription = false,
  hasDetail = false,
}: PaymentSourceLabelProps) => {
  const detail = hasDetail ? getPaymentSourceDetail(source) : undefined;

  return (
    <div className={styles.label}>
      <PaymentTypeIcon source={source} />

      <div className={styles.content}>
        <div className={styles.name}>
          <Text
            variant="body-md/semibold"
            color={hasDetail ? 'text-strong' : 'text-default'}
            className={clsx(!hasDetail && styles.small)}
          >
            {getPaymentSourceName(source)}
          </Text>

          {isDefault && <Tag className={styles.default} text={intl.string(t.DEFAULT)} />}

          {isForSubscription && (
            <Tag className={styles.subscription} text={intl.string(t.PAYMENT_SOURCE_SUBSCRIPTION)} />
          )}

          {source.invalid && <Tag className={styles.invalid} text={intl.string(t.PAYMENT_SOURCE_INVALID)} />}
        </div>

        {detail && (
          <Text variant="body-sm/normal" color="text-subtle" className={styles.detail}>
            {detail}
          </Text>
        )}
      </div>
    </div>
  );
};
