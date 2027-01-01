import { getFavoriteKey } from '@/features/gifs/lib/gifs';
import { useClientStore } from '@/shared/hooks/useClientStore';

export const useIsFavoriteGif = (url: string) => {
  return useClientStore('userSettings', ({ frecency }) => {
    const gifs = frecency?.favoriteGifs?.gifs ?? {};

    return url in gifs || getFavoriteKey(url) in gifs;
  });
};
