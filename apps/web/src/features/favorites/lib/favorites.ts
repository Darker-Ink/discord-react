import { getFavoriteThreadRules, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { showToast, StarIcon } from 'discord-mana';
import { channelModals } from '@/features/channels/modals';
import type { Destination } from '@/features/message-modals/lib/destinations';
import { getDestinations } from '@/features/message-modals/lib/getDestinations';
import { messageModals } from '@/features/message-modals/modals';
import { client } from '@/shared/lib/client';
import { favoriteLimit } from '@/shared/lib/favoriteLimit';

const openLimit = (count: number) => {
  favoriteLimit.open({ text: intl.formatToPlainString(t.FAVORITES_LIMIT_REACHED_BODY, { count }) });
};

/** Tells when they're added, or why not. */
export const addFavorites = (channelIds: string[], parentId: string | null = null) => {
  const limit = client.settings.addFavoriteChannels(channelIds, { parentId });

  if (limit !== null) {
    openLimit(limit);

    return;
  }

  showToast({ text: intl.string(t.FAVORITE_ADDED), icon: StarIcon });
};

/** Lets the user pick the channels and DMs to add, in a category if there's one. */
export const openAddFavorites = (parentId: string | null = null) => {
  const favorites = client.stores.userSettings.getState().settings?.favorites?.favoriteChannels ?? {};

  const isNew = (destination: Destination) => {
    const id = destination.type === 'user' ? destination.channelId : destination.channel.id;

    return id === undefined || !(id in favorites);
  };

  messageModals.addToFavorites.open({
    destinations: getDestinations({ isForWriting: false }).filter(isNew),
    onlySuggestsRecent: true,
    onAdd: (channelIds) => addFavorites(channelIds, parentId),
  });
};

export const openRenameFavorite = (channel: Channel, nickname: string | null) => {
  channelModals.favoriteName.open({
    channel,
    nickname: nickname ?? undefined,
    onSave: (name) => client.settings.setFavoriteNickname(channel.id, name),
  });
};

export const openFavoriteThreadSettings = () => {
  channelModals.favoriteThreads.open({
    settings: getFavoriteThreadRules(client.stores.userSettings.getState().settings),
    onSave: client.settings.setFavoriteThreadRules,
  });
};

export const openCreateFavoriteCategory = () => {
  channelModals.createFavoriteCategory.open({
    onCreate: (name) => {
      const limit = client.settings.createFavoriteCategory(name);

      if (limit !== null) {
        openLimit(limit);
      }
    },
  });
};

/** Asks first for a category, because the channels in it lose their place. */
export const removeFavorite = (channel: Channel, isCategory = false) => {
  const remove = () => client.settings.removeFavoriteChannel(channel.id);

  if (isCategory) {
    channelModals.removeFavorite.open({ channel, onRemove: remove });
  } else {
    remove();
  }
};
