import type { SoundboardSound } from '@discord/core';
import { client } from '@/shared/lib/client';
import { favoriteLimit } from '@/shared/lib/favoriteLimit';

export const setFavoriteSound = ({ sound_id: soundId }: SoundboardSound, isFavorite: boolean) => {
  if (!isFavorite) {
    client.settings.removeFavorite('sound', soundId);
  } else if (!client.settings.addFavorite('sound', soundId)) {
    void favoriteLimit.open({});
  }
};
