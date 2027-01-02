import { getFavoriteChannels } from '@discord/core';
import { useMemo } from 'react';
import { useClientStore } from './useClientStore';

/** The channels and categories on the Favorites page, from top to bottom. */
export const useFavoriteChannels = () => {
  const section = useClientStore('userSettings', ({ settings }) => settings?.favorites);

  return useMemo(() => getFavoriteChannels(section), [section]);
};
