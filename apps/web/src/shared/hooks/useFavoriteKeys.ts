import { getFavorites, type FavoriteKind } from '@discord/core';
import { useMemo } from 'react';
import { useClientStore } from './useClientStore';

/** What the user marked as a favorite, in their order. */
export const useFavoriteKeys = (kind: FavoriteKind) => {
  const frecency = useClientStore('userSettings', (state) => state.frecency);

  return useMemo(() => getFavorites(frecency, kind), [frecency, kind]);
};
