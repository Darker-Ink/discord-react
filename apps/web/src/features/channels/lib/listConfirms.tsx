import { ChannelType } from 'discord-api-types/v10';
import { Text } from 'discord-mana';
import { defineConfirm } from '@/features/modals';
import { getChannelLabel, type ChannelSummary } from '@/shared/lib/channels';

interface RemovedChannel {
  channel: ChannelSummary;
  onRemove: () => unknown;
}

const getFavoriteText = (channel: ChannelSummary) => {
  const name = <strong>{getChannelLabel(channel)}</strong>;

  if (channel.type === ChannelType.GuildCategory) {
    return {
      subtitle: (
        <>
          Are you sure you want to delete {name} from Favorites? Conversations under this category will be
          uncategorized.
        </>
      ),
      confirmText: 'Remove Category',
    };
  }

  return {
    subtitle: (
      <>
        Are you sure you want to remove {name} from Favorites? You can add {name} back into Favorites at any time.
      </>
    ),
    confirmText: 'Remove Channel',
  };
};

/** Changes to lists of channels that are saved by whoever opens these. */
export const listConfirms = {
  removeFavorite: defineConfirm(({ channel, onRemove }: RemovedChannel) => ({
    title: 'Remove from Favorites',
    ...getFavoriteText(channel),
    onConfirm: onRemove,
  })),

  removeRecommendedChannel: defineConfirm(
    ({ channel, onRemove }: Omit<RemovedChannel, 'channel'> & { channel?: ChannelSummary }) => ({
      title: 'Remove Recommended Channel',
      children: (
        <Text variant="body-sm/normal">
          Are you sure you want to remove {channel ? <strong>{getChannelLabel(channel)}</strong> : 'this channel'} from
          recommended channels?
        </Text>
      ),
      confirmText: 'Remove',
      onConfirm: onRemove,
    }),
  ),

  unpinToReorder: defineConfirm(({ onUnpin }: { onUnpin: () => unknown }) => ({
    title: 'Trying to reorder a pinned channel?',
    subtitle: 'Unpin this channel before reordering. Pinning is only for you, but channel order applies to everyone.',
    confirmText: 'Unpin Channel',
    variant: 'primary',
    onConfirm: onUnpin,
  })),
};
