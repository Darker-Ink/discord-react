import { isFavorited, isOptInActive, type Channel } from '@discord/core';
import { channelModals, canMoveIn } from '@/features/channels';
import { client } from '@/shared/lib/client';
import { getGuild } from '@/shared/lib/guildData';
import type { ListItem } from './listItems';
import { hideReorderTip, isReorderTipHidden } from './reorderTip';
import { setServerMenuOpen } from './serverMenu';

/** The rows that can be moved, in the order they're in. Threads and people move with their channel. */
export const getMovableChannels = (items: ListItem[]): Channel[] => {
  return items.flatMap((item) => (item.type === 'category' || item.type === 'channel' ? [item.channel] : []));
};

const isPinned = ({ id, guild_id: guildId = '' }: Channel) => {
  return isFavorited(id, client.stores.guildSettings.getState().settings[guildId]);
};

/** Whether the user may move it. When something else is in the way, it says what. */
export const canPickUp = (channel: Channel) => {
  const guildId = channel.guild_id ?? '';
  const settings = client.stores.guildSettings.getState().settings[guildId];

  if (!canMoveIn(guildId, channel.parent_id)) {
    return false;
  }

  if (isOptInActive(getGuild(guildId), settings)) {
    if (!isReorderTipHidden()) {
      void channelModals.showAllChannels.open({
        onShowAll: () => setServerMenuOpen(true),
        onDontShowAgain: hideReorderTip,
      });
    }

    return false;
  }

  if (isPinned(channel)) {
    void channelModals.unpinToReorder.open({
      onUnpin: () => client.guilds.setChannelPinned(guildId, channel.id, false),
    });

    return false;
  }

  return true;
};

/** Pinned channels are at the top of the list, not where they belong. */
export const canTakeDrop = (channel: Channel) => !isPinned(channel);
