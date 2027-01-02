import { isThread, type Guild } from '@discord/core';
import { FavoriteChannelMenu } from '@/features/favorites/components/FavoriteChannelMenu';
import { useIsInFavorites } from '@/features/channel-list/lib/listPlace';
import { useChannel } from '@/shared/hooks/useEntities';
import { ChannelMenu } from './ChannelMenu';
import { ThreadMenu } from './ThreadMenu';

interface RowMenuProps {
  channelId: string;
  guild: Guild;
  onClose: () => void;
}

/** What a right click on a channel opens. On the Favorites page the row has another name and category than the channel. */
export const RowMenu = ({ channelId, guild, onClose }: RowMenuProps) => {
  const channel = useChannel(channelId);
  const isInFavorites = useIsInFavorites();

  if (!channel) {
    return null;
  }

  if (isThread(channel)) {
    return <ThreadMenu thread={channel} onClose={onClose} />;
  }

  return isInFavorites ? (
    <FavoriteChannelMenu channel={channel} guild={guild} onClose={onClose} />
  ) : (
    <ChannelMenu channel={channel} guild={guild} onClose={onClose} />
  );
};
