import { Redirect } from 'wouter';
import { FavoritesHome, useFavoriteGroups } from '@/features/favorites';
import { getLastChannel } from '@/shared/lib/lastChannels';
import { FAVORITES, getChannelPath } from '@/shared/lib/routes';

/** Opens the favorite that was open last, or the first one. */
export const NoFavoriteScreen = () => {
  const channels = useFavoriteGroups().flatMap((group) => group.channels);
  const lastId = getLastChannel(FAVORITES);
  const next = channels.find(({ id }) => id === lastId) ?? channels[0];

  return next ? <Redirect to={getChannelPath(FAVORITES, next.id)} replace /> : <FavoritesHome />;
};
