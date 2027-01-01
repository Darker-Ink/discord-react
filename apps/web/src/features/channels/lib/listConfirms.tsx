import { intl, t } from '@discord/i18n';
import { ChannelType } from 'discord-api-types/v10';
import { Text } from 'discord-mana';
import { defineAlert, defineConfirm } from '@/features/modals';
import { getChannelLabel, type ChannelSummary } from '@/shared/lib/channels';

interface RemovedChannel {
  channel: ChannelSummary;
  onRemove: () => unknown;
}

const getFavoriteText = (channel: ChannelSummary) => {
  const channelName = getChannelLabel(channel);

  return channel.type === ChannelType.GuildCategory
    ? {
        subtitle: intl.format(t.DELETE_FAVORITES_CATEGORY_BODY, { channelName }),
        confirmText: intl.string(t.DELETE_FAVORITES_CATEGORY_CONFIRM),
      }
    : {
        subtitle: intl.format(t.DELETE_FAVORITES_CHANNEL_BODY, { channelName }),
        confirmText: intl.string(t.DELETE_FAVORITES_CHANNEL_CONFIRM),
      };
};

/** Changes to lists of channels that are saved by whoever opens these. */
export const listConfirms = {
  removeFavorite: defineConfirm(({ channel, onRemove }: RemovedChannel) => ({
    title: intl.string(t.DELETE_FAVORITES_CHANNEL_TITLE),
    ...getFavoriteText(channel),
    onConfirm: onRemove,
  })),

  /** A forum has only one. */
  replacePinnedPost: defineAlert(({ onConfirm }: { onConfirm: () => void }) => ({
    title: intl.string(t.FORUM_PIN_CONFIRM_TITLE),
    subtitle: intl.string(t.FORUM_PIN_CONFIRM_BODY),
    onConfirm,
  })),

  removeRecommendedChannel: defineConfirm(
    ({ channel, onRemove }: Omit<RemovedChannel, 'channel'> & { channel?: ChannelSummary }) => ({
      title: intl.string(t.WELCOME_CHANNEL_DELETE_CONFIRM_TITLE),
      children: (
        <Text variant="body-sm/normal">
          {channel
            ? intl.format(t.WELCOME_CHANNEL_DELETE_CONFIRM_BODY, { channelName: getChannelLabel(channel) })
            : intl.string(t.WELCOME_CHANNEL_DELETE_CONFIRM_BODY_GENERIC)}
        </Text>
      ),
      confirmText: intl.string(t.REMOVE),
      onConfirm: onRemove,
    }),
  ),

  unpinToReorder: defineConfirm(({ onUnpin }: { onUnpin: () => unknown }) => ({
    title: intl.string(t.GUILD_SIDEBAR_PINNED_REORDER_DIALOG_TITLE),
    subtitle: intl.string(t.GUILD_SIDEBAR_PINNED_REORDER_DESCRIPTION),
    confirmText: intl.string(t.GUILD_SIDEBAR_PINNED_REORDER_CONFIRM),
    variant: 'primary',
    onConfirm: onUnpin,
  })),
};
