import { getBoostCount, getNitroPlanId, type Subscription, type SubscriptionInvoice } from '@discord/core';
import { Spinner } from 'discord-mana';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { BoostsBanner } from './BoostsBanner';
import { NitroBanner } from './NitroBanner';
import { PaymentInfo } from './PaymentInfo';
import styles from './SubscriptionView.module.css';

/** The next payment of a subscription, once its `SubscriptionView` loaded it. */
export const usePreview = (subscriptionId: string | undefined): SubscriptionInvoice | undefined => {
  return useClientStore('billing', (state) => state.previews[subscriptionId ?? '']?.value);
};

interface SubscriptionViewProps {
  subscription: Subscription;
  isPaymentMissing: boolean;
}

/** What's in a subscription and when it's paid. */
export const SubscriptionView = ({ subscription, isPaymentMissing }: SubscriptionViewProps) => {
  const invoice = usePreview(subscription.id);
  const planId = getNitroPlanId(subscription);

  useEffect(() => void client.billing.loadPreview(subscription.id, { force: true }), [subscription.id]);

  if (!invoice) {
    return <Spinner />;
  }

  return (
    <div>
      <div className={styles.parts}>
        {planId && <NitroBanner subscription={subscription} planId={planId} invoice={invoice} />}
        {getBoostCount(subscription) > 0 && <BoostsBanner subscription={subscription} invoice={invoice} />}
      </div>

      <PaymentInfo subscription={subscription} invoice={invoice} isPaymentMissing={isPaymentMissing} />
    </div>
  );
};
