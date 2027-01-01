import { DAY, HelpArticle, isBoughtInStore, SubscriptionStatus } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { FieldSet, Heading, Spinner } from 'discord-mana';
import { useEffect, useState } from 'react';
import { useNitroSubscriptions } from '@/features/billing/hooks/useNitroSubscriptions';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { helpArticle } from '@/shared/lib/helpArticle';
import { BillingWarning } from './BillingWarning';
import { Credits } from './Credits';
import { NitroTerms } from './NitroTerms';
import { NothingCard } from './NothingCard';
import { PlanChangeNotice } from './PlanChangeNotice';
import styles from './Subscriptions.module.css';
import { SubscriptionView, usePreview } from './SubscriptionView';

/** How early Discord asks for a way to pay. */
const WARNING_DAYS = 7;

/** What the user pays for again and again. */
export const Subscriptions = () => {
  const isLoaded = useClientStore('billing', ({ subscriptions: { value, error } }) => Boolean(value ?? error));
  const sources = useClientStore('billing', (state) => state.paymentSources.value);
  const subscriptions = useNitroSubscriptions();
  const [now] = useState(Date.now);

  const [subscription] = subscriptions;
  const invoice = usePreview(subscription?.id);

  useEffect(() => {
    void client.billing.loadSubscriptions({ force: true });
    void client.billing.loadPaymentSources({ force: true });
  }, []);

  if (!isLoaded) {
    return (
      <div className={styles.loading}>
        <Spinner />
      </div>
    );
  }

  const isPastDue = subscription?.status === SubscriptionStatus.PastDue;
  const isFromStore = subscription ? isBoughtInStore(subscription) : false;
  const source = sources?.find(({ id }) => id === subscription?.payment_source_id);

  const isPaymentMissing =
    Boolean(subscription) &&
    !isFromStore &&
    !subscription.payment_source_id &&
    (invoice?.total ?? 0) > 0 &&
    (isPastDue || Date.parse(subscription.current_period_end) - now <= WARNING_DAYS * DAY);

  return (
    <div className={styles.subscriptions}>
      {subscriptions.length > 1 && (
        <BillingWarning isCritical>
          {intl.format(t.DUPLICATE_SUBSCRIPTIONS_BANNER, { helpCenterLink: helpArticle(HelpArticle.Nitro) })}
        </BillingWarning>
      )}

      <FieldSet
        label={intl.string(t.USER_SETTINGS_SUBSCRIPTIONS_HEADER)}
        description={intl.string(t.BILLING_PAYMENT_PREMIUM_DESCRIPTION)}
      >
        {isPaymentMissing && <BillingWarning>{intl.string(t.MISSING_PAYMENT_METHOD_BANNER)}</BillingWarning>}

        {isPastDue && source?.invalid && !isFromStore && (
          <BillingWarning>{intl.string(t.INVALID_PAYMENT_METHOD_BANNER)}</BillingWarning>
        )}

        {subscription && <PlanChangeNotice subscription={subscription} />}

        {subscriptions.map((one, index) => (
          <div key={one.id} className={subscriptions.length > 1 ? styles.duplicate : undefined}>
            {index > 0 && (
              <Heading variant="heading-sm/semibold" color="none" className={styles.title}>
                {intl.string(t.DUPLICATE_SUBSCRIPTIONS)}
              </Heading>
            )}

            <SubscriptionView subscription={one} isPaymentMissing={isPaymentMissing} />
          </div>
        ))}

        {!subscription && <NothingCard text={intl.string(t.USER_SETTINGS_NO_SUBSCRIPTIONS)} />}
      </FieldSet>

      <Credits subscription={subscription} />
      <hr className={styles.line} />
      {subscription && <NitroTerms subscription={subscription} />}
    </div>
  );
};
