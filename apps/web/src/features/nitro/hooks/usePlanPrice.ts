import { getPlanPrice, NitroSkuId, SubscriptionPlanId } from '@discord/core';
import { useEffect } from 'react';
import { formatPrice } from '@/features/billing';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

const MONTHS = {
  basic: { skuId: NitroSkuId.Basic, planId: SubscriptionPlanId.BasicMonth },
  nitro: { skuId: NitroSkuId.Nitro, planId: SubscriptionPlanId.NitroMonth },
};

export type Tier = keyof typeof MONTHS;

/** What a month costs in the user's country, like "$9.99". Nothing until Discord said it. */
export const usePlanPrice = (tier: Tier) => {
  const { skuId, planId } = MONTHS[tier];

  useEffect(() => void client.billing.loadPlans(skuId), [skuId]);

  const plan = useClientStore('billing', ({ plans }) => plans[skuId]?.value?.find(({ id }) => id === planId));
  const price = plan && getPlanPrice(plan);

  return price && formatPrice(price.amount, price.currency);
};
