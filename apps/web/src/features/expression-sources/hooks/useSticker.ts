import type { Sticker } from '@discord/core';
import { useEffect, useState } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** Everything about a sticker in a message. Undefined while it loads, null when it's gone. */
export const useSticker = (stickerId: string): Sticker | null | undefined => {
  const [isGone, setGone] = useState(false);
  const ofGuild = useClientStore('expressions', ({ stickers }) => stickers[stickerId]);
  const other = useClientStore('stickerPacks', ({ stickers }) => stickers[stickerId]);

  useEffect(() => {
    void client.expressions.loadSticker(stickerId).then((sticker) => setGone(sticker === null));
  }, [stickerId]);

  return ofGuild ?? other ?? (isGone ? null : undefined);
};
