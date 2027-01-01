import type { StickerPack } from '@discord/core';
import { useEffect, useState } from 'react';
import { useStickerPacks } from '@/features/stickers/hooks/useStickerPacks';
import { client } from '@/shared/lib/client';

/** One of Discord's own packs. It can be an old one that the picker doesn't have anymore. */
export const useStickerPack = (packId: string) => {
  const packs = useStickerPacks();
  const current = packs?.find(({ id }) => id === packId);
  const isOld = packs !== undefined && !current;
  const [oldPack, setOldPack] = useState<StickerPack>();

  useEffect(() => {
    if (isOld) {
      client.expressions
        .loadStickerPack(packId)
        .then(setOldPack)
        .catch(() => undefined);
    }
  }, [isOld, packId]);

  return { pack: current ?? oldPack, isOld };
};
