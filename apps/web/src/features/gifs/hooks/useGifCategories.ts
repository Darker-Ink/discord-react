import { useEffect } from 'react';
import { useStore } from 'zustand';
import { gifCategoriesStore, loadGifCategories } from '@/features/gifs/lib/gifCategories';

export const useGifCategories = () => {
  useEffect(() => {
    // The tiles stay gray without it.
    loadGifCategories().catch(() => undefined);
  }, []);

  return useStore(gifCategoriesStore);
};
