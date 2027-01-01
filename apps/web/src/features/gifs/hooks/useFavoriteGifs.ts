import { getFavoriteGifs } from '@discord/core';
import { useEffect, useMemo } from 'react';
import { fromFavorite } from '@/features/gifs/lib/gifs';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** The newest first. */
export const useFavoriteGifs = () => {
  const frecency = useClientStore('userSettings', (state) => state.frecency);

  useEffect(() => client.settings.loadFrecency(), []);

  return useMemo(() => getFavoriteGifs(frecency).map(fromFavorite), [frecency]);
};
