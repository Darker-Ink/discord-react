import { compareSnowflakes, DiscordURL, PaymentSourceType, SubscriptionStatus } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Divider, Spinner, Text } from 'discord-mana';
import { Fragment, useEffect } from 'react';
import { useNitroSubscriptions } from '@/features/billing/hooks/useNitroSubscriptions';
import { openDiscord } from '@/features/billing/lib/openDiscord';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { PaymentSourceLabel } from './PaymentSourceLabel';
import styles from './PaymentSources.module.css';

const openBilling = () => openDiscord(DiscordURL.Billing);

/** How the user can pay. All of it is changed on Discord's own page. */
export const PaymentSources = () => {
  const { value = [], isLoading } = useClientStore('billing', (state) => state.paymentSources);
  const subscription = useNitroSubscriptions().find(({ status }) => status !== SubscriptionStatus.Canceled);

  useEffect(() => {
    void client.billing.loadPaymentSources({ force: true });
    void client.billing.loadSubscriptions({ force: true });
  }, []);

  if (isLoading && value.length === 0) {
    return (
      <div className={styles.loading}>
        <Spinner />
      </div>
    );
  }

  const sources = value
    .filter(({ type }) => type !== PaymentSourceType.Wallet)
    .toSorted((a, b) => Number(b.isDefault) - Number(a.isDefault) || compareSnowflakes(a.id, b.id));

  return (
    <div>
      {sources.map((source) => (
        <Fragment key={source.id}>
          <div className={styles.source}>
            <PaymentSourceLabel
              hasDetail
              source={source}
              isDefault={source.isDefault}
              isForSubscription={source.id === subscription?.payment_source_id}
            />

            <Button variant="secondary" size="sm" text={intl.string(t.EDIT)} onClick={openBilling} />
          </div>

          <Divider />
        </Fragment>
      ))}

      <div className={styles.footer}>
        {value.length === 0 && (
          <div className={styles.empty}>
            <Text variant="body-sm/normal">{intl.string(t.BILLING_NO_PAYMENT_METHOD)}</Text>

            <Text variant="body-sm/normal" color="text-subtle" className={styles.hint}>
              {intl.string(t.BILLING_NO_PAYMENT_METHOD_DESCRIPTION)}
            </Text>
          </div>
        )}

        <Button text={intl.string(t.BILLING_ADD_PAYMENT_METHOD)} onClick={openBilling} />
      </div>
    </div>
  );
};
