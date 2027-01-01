import {
  DiscordURL,
  isBoughtFromApple,
  isBoughtInStore,
  PaymentSourceType,
  type Subscription,
  type SubscriptionInvoice,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Button, ChevronSmallDownIcon, Clickable, Field, FieldSet, Heading, Text } from 'discord-mana';
import { PaymentTypeIcon } from '@/features/billing/components/sources/PaymentTypeIcon';
import { openDiscord } from '@/features/billing/lib/openDiscord';
import { getPaymentSourceOptionName } from '@/features/billing/lib/paymentSourceText';
import { getStoreLinks } from '@/features/billing/lib/storeLinks';
import { getNextPaymentText } from '@/features/billing/lib/subscriptionText';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './PaymentInfo.module.css';

const openSubscriptions = () => openDiscord(DiscordURL.Subscriptions);

interface PaymentInfoProps {
  subscription: Subscription;
  invoice: SubscriptionInvoice;

  /** Nothing can be charged, so it's about to end. */
  isPaymentMissing: boolean;
}

/** What the subscription is paid with. It's only changed on Discord's own page. */
const PaidWith = ({ subscription, isPaymentMissing }: Omit<PaymentInfoProps, 'invoice'>) => {
  const sources = useClientStore('billing', (state) => state.paymentSources.value) ?? [];
  const usable = sources.filter(({ invalid, type }) => !invalid && type !== PaymentSourceType.Wallet);

  if (isBoughtInStore(subscription)) {
    return (
      <Button
        fullWidth
        variant="secondary"
        text={intl.string(t.BILLING_MANAGE_BILLING)}
        onClick={() => openDiscord(getStoreLinks(subscription).paymentSources)}
      />
    );
  }

  if (usable.length === 0) {
    return (
      <Button
        fullWidth
        variant={isPaymentMissing ? 'primary' : 'secondary'}
        text={intl.string(t.BILLING_ADD_PAYMENT_METHOD)}
        onClick={openSubscriptions}
      />
    );
  }

  const source = usable.find(({ id }) => id === subscription.payment_source_id);

  return (
    <Clickable className={styles.source} onClick={openSubscriptions}>
      {source && (
        <div className={styles.icon}>
          <PaymentTypeIcon source={source} />
        </div>
      )}

      <Text variant="body-md/normal" color="text-default" className={styles.name}>
        {source ? getPaymentSourceOptionName(source) : intl.string(t.ATTACH_PAYMENT_SOURCE_PROMPT_OPTION)}
      </Text>

      <ChevronSmallDownIcon size="md" color="currentColor" />
    </Clickable>
  );
};

/** When and how the next payment happens. */
export const PaymentInfo = ({ subscription, invoice, isPaymentMissing }: PaymentInfoProps) => (
  <FieldSet label={intl.string(t.BILLING_STEP_PAYMENT)}>
    <div className={styles.blocks}>
      <div className={clsx(styles.block, styles.next)}>
        <Heading variant="heading-sm/semibold" className={styles.title}>
          {intl.string(t.PREMIUM_SETTINGS_BILLING_INFO)}
        </Heading>

        <div>{getNextPaymentText(subscription, invoice)}</div>
      </div>

      <div className={styles.block}>
        <Field
          label={
            isBoughtInStore(subscription)
              ? intl.formatToPlainString(t.BILLING_MANAGED_BY_PAYMENT_GATEWAY, {
                  paymentGatewayName: isBoughtFromApple(subscription) ? 'Apple' : 'Google',
                })
              : intl.string(t.BILLING_PAY_FOR_IT_WITH)
          }
        >
          <PaidWith subscription={subscription} isPaymentMissing={isPaymentMissing} />
        </Field>
      </div>
    </div>
  </FieldSet>
);
