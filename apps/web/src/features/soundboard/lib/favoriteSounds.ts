import { intl, t } from '@discord/i18n';
import { MAX_FAVORITES, type SoundboardSound } from '@discord/core';
import { defineConfirm } from '@/features/modals';
import { client } from '@/shared/lib/client';

const tooManyFavorites = defineConfirm(() => ({
  title: intl.string(t.FAVORITES_LIMIT_REACHED_TITLE),
  subtitle: intl.formatToPlainString(t.FAVORITES_LIMIT_REACHED_BODY, { count: MAX_FAVORITES }),
  confirmText: intl.string(t.OKAY),
}));

export const setFavoriteSound = ({ sound_id: soundId }: SoundboardSound, isFavorite: boolean) => {
  if (!isFavorite) {
    client.settings.removeFavorite('sound', soundId);
  } else if (!client.settings.addFavorite('sound', soundId)) {
    void tooManyFavorites.open();
  }
};
