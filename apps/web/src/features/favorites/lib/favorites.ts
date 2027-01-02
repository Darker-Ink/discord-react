import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { showToast, StarIcon } from 'discord-mana';
import { channelModals } from '@/features/channels/modals';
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
