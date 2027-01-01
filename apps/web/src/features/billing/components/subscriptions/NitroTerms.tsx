import {
  DiscordURL,
  getKnownPlan,
  getNitroPlanId,
  isBoughtInStore,
  PlanInterval,
  SubscriptionStatus,
  type Subscription,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { formatPrice } from '@/features/billing/lib/formatPrice';
import { usePreview } from './SubscriptionView';

/** What the user agreed to. */
export const NitroTerms = ({ subscription }: { subscription: Subscription }) => {
  const invoice = usePreview(subscription.id);
  const plan = getKnownPlan(getNitroPlanId(subscription) ?? '');

  if (!invoice || !plan || subscription.status === SubscriptionStatus.Canceled || isBoughtInStore(subscription)) {
    return null;
  }

  const values = {
    price: formatPrice(invoice.total, invoice.currency),
    termsUrl: DiscordURL.Terms,
    paidURL: DiscordURL.PaidTerms,
    privacyUrl: DiscordURL.Privacy,
  };

  const getText = () => {
    if (plan.interval === PlanInterval.Year) {
      return intl.format(t.BILLING_PAYMENT_PREMIUM_TERMS_LEGALESE_YEARLY, values);
    }

    return plan.intervalCount === 1
      ? intl.format(t.BILLING_PAYMENT_PREMIUM_TERMS_LEGALESE_MONTHLY, values)
      : intl.format(t.BILLING_PAYMENT_PREMIUM_TERMS_LEGALESE_MULTI_MONTH, {
          ...values,
          intervalCount: plan.intervalCount,
        });
  };

  return (
    <Text variant="body-xs/normal" color="text-muted">
      {getText()}
    </Text>
  );
};
