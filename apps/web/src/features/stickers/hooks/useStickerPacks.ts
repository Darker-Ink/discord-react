import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** Discord's own stickers. Undefined while they load. */
export const useStickerPacks = () => {
  useEffect(() => {
    client.expressions.loadStickerPacks().catch(() => undefined);
  }, []);

  return useClientStore('stickerPacks', (state) => state.packs.value);
};
