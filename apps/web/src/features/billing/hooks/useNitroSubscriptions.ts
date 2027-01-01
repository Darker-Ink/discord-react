import { getNitroSubscriptions, type Subscription } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

const NONE: Subscription[] = [];

/** The subscriptions of Nitro and boosts, the ones that were bought on Discord first. There should only be one. */
export const useNitroSubscriptions = () => {
  const subscriptions = useClientStore('billing', (state) => state.subscriptions.value) ?? NONE;

  return getNitroSubscriptions(subscriptions).toSorted((a, b) => (a.payment_gateway ?? 0) - (b.payment_gateway ?? 0));
};
