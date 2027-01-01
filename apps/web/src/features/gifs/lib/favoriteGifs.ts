import { intl, t } from '@discord/i18n';
import { client } from '@/shared/lib/client';
import { favoriteLimit } from '@/shared/lib/favoriteLimit';
import { getFavoriteKey, toFavorite, type ShownGif } from './gifs';

export const addFavoriteGif = (gif: ShownGif) => {
  if (!client.settings.addFavoriteGif(toFavorite(gif))) {
    void favoriteLimit.open({ text: intl.string(t.FAVORITE_GIFS_LIMIT_REACHED_BODY) });
  }
};

export const removeFavoriteGif = (url: string) => {
  client.settings.removeFavoriteGif(url);
  client.settings.removeFavoriteGif(getFavoriteKey(url));
};
