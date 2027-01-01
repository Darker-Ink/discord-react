import { useStore } from 'zustand';
import { composerStore } from '@/features/composer/lib/composerStore';

/** The sticker that goes with the next message. */
export const useAttachedSticker = (listId: string) => useStore(composerStore, ({ stickers }) => stickers[listId]);
