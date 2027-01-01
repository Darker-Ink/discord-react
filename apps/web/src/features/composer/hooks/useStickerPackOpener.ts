import type { ExpressionPickerHandle } from 'discord-mana';
import { useEffect, type RefObject } from 'react';
import { openedPackStore } from '@/features/stickers/lib/openedPackStore';

/** Opens the sticker picker when something asks for a pack of it. */
export const useStickerPackOpener = (pickerRef: RefObject<ExpressionPickerHandle | null>, channelId: string) => {
  useEffect(() => {
    return openedPackStore.subscribe(({ opened }) => {
      if (opened?.channelId === channelId) {
        pickerRef.current?.toggle('sticker');
      }
    });
  }, [pickerRef, channelId]);
};
