import { CollectiblePurchaseType } from '@discord/core';
import { useEffect, useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** A decoration, an effect, a nameplate or a frame that the user has. */
export interface OwnedCollectible {
  sku_id: string;
  name: string;
  isNitro: boolean;
  purchasedAt?: string | null;
  expiresAt?: string | null;
  [name: string]: unknown;
}

/** What the user can put on, of one `CollectibleType`. */
export const useOwnedCollectibles = (type: number) => {
  const purchases = useClientStore('collectibles', (state) => state.purchases);

  useEffect(() => {
    void client.collectibles.loadPurchases();
  }, []);

  const items = useMemo(() => {
    const owned = new Map<string, OwnedCollectible>();

    for (const purchase of purchases?.value ?? []) {
      const isNitro = purchase.purchase_type === CollectiblePurchaseType.Nitro;

      for (const item of purchase.items.filter((other) => other.type === type && !owned.has(other.sku_id))) {
        owned.set(item.sku_id, {
          ...item,
          name: item.label ?? purchase.name,
          isNitro,
          purchasedAt: purchase.purchased_at,
          expiresAt: purchase.expires_at,
          expires_at: purchase.expires_at,
        });
      }
    }

    return [...owned.values()];
  }, [purchases?.value, type]);

  return { items, isLoading: !purchases || (purchases.isLoading && items.length === 0) };
};
