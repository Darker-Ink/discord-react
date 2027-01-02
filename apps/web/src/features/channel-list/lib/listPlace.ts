import type { Channel } from '@discord/core';
import { createContext, useContext } from 'react';
import { FAVORITES, getChannelPath } from '@/shared/lib/routes';

/** Whether the rows are on the Favorites page, and not in their server. */
export const FavoritesContext = createContext(false);

FavoritesContext.displayName = 'FavoritesContext';

export const useIsInFavorites = () => useContext(FavoritesContext);

/** Where the rows of the list go to. */
export const useChannelPath = () => {
  const isInFavorites = useIsInFavorites();

  return ({ id, guild_id: guildId }: Channel) => getChannelPath(isInFavorites ? FAVORITES : guildId, id);
};
