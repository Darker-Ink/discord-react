import type { Sticker } from '@discord/core';
import { client } from '@/shared/lib/client';
import { favoriteLimit } from '@/shared/lib/favoriteLimit';

export const setFavoriteSticker = ({ id }: Pick<Sticker, 'id'>, isFavorite: boolean) => {
  if (!isFavorite) {
    client.settings.removeFavorite('sticker', id);
  } else if (!client.settings.addFavorite('sticker', id)) {
    void favoriteLimit.open({});
  }
};
