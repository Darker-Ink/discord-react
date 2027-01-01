import { getDisplayProfile, type APIProfileFrame, type APIUserProfile, type ProfileEffectConfig } from 'discord-mana';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** What the shop has under a SKU. It loads it, and is null until then. */
export const useCollectibleProduct = (skuId: string | undefined) => {
  const product = useClientStore('collectibles', ({ products }) => (skuId ? products[skuId]?.value : undefined));

  useEffect(() => {
    if (skuId) {
      void client.collectibles.load(skuId);
    }
  }, [skuId]);

  return product ?? null;
};

const useCollectible = <Item>(skuId: string | undefined) => {
  return (useCollectibleProduct(skuId)?.items[0] ?? null) as Item | null;
};

/** What the effect and the frame of a profile look like. */
export const useProfileCollectibles = (profile: APIUserProfile | null, guildId: string | null) => {
  const display = profile && getDisplayProfile(profile, guildId);

  return {
    profileEffect: useCollectible<ProfileEffectConfig>(display?.profileEffectSkuId),
    profileFrame: useCollectible<APIProfileFrame>(display?.profileFrameSkuId),
  };
};
