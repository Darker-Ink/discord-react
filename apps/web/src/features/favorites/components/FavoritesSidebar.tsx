import { intl, t } from '@discord/i18n';
import sidebarStyles from '@/features/channel-list/components/ChannelList.module.css';
import { FavoritesContext } from '@/features/channel-list/lib/listPlace';
import { useFavoriteGroups } from '@/features/favorites/hooks/useFavoriteRows';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { client } from '@/shared/lib/client';
import { useEffect } from 'react';
import { EmptyFavorites } from './EmptyFavorites';
import { FavoriteList } from './FavoriteList';
import { FavoritesHeader } from './FavoritesHeader';

/** What takes the place of the channel list on the Favorites page. */
export const FavoritesSidebar = () => {
  const { channelId } = useCurrentRoute();
  const groups = useFavoriteGroups();
  const isOnline = useClientStore('session', ({ sessionId }) => sessionId !== null);

  const isEmpty = groups.length === 1 && groups[0].channels.length === 0;

  useEffect(() => {
    if (!isOnline) {
      return;
    }

    void client.threads.loadMissing(client.settings.getMissingFavoriteThreads()).then(() => {
      client.settings.pruneFavoriteThreads(channelId);
    });
  }, [isOnline, channelId]);

  return (
    <FavoritesContext value>
      <nav
        className={sidebarStyles.sidebar}
        aria-label={intl.formatToPlainString(t.GUILD_SIDEBAR_A11Y_LABEL, {
          guildName: intl.string(t.FAVORITES_GUILD_NAME),
        })}
      >
        <FavoritesHeader />
        {isEmpty ? <EmptyFavorites /> : <FavoriteList groups={groups} selectedId={channelId} />}
      </nav>
    </FavoritesContext>
  );
};
