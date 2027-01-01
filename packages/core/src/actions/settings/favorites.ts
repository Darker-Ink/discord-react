import {
  addFavoriteGif,
  getFavorites,
  MAX_FAVORITES,
  type FavoriteGif,
  type FavoriteKind,
  type Section,
} from '@core/userSettings';
import type { ActionContext } from '@core/actions/context';
import type { SettingsEditor } from './createSettingsEditor';

type Change = (keys: string[]) => string[];

export const createFavoriteActions = ({ stores }: ActionContext, { edit }: SettingsEditor) => {
  const getSettings = () => stores.userSettings.getState().frecency;

  const change = (kind: FavoriteKind, update: Change) => {
    switch (kind) {
      case 'emoji':
        edit('frecency', 'favoriteEmojis', (section) => {
          section.emojis = update(section.emojis);
        });

        break;

      case 'sticker':
        edit('frecency', 'favoriteStickers', (section) => {
          section.stickerIds = update(section.stickerIds.map(String)).map(BigInt);
        });

        break;

      case 'sound':
        edit('frecency', 'favoriteSoundboardSounds', (section) => {
          const ids = update(section.soundIds.map(String)).map(BigInt);

          section.soundIds = ids;
          section.orderedSoundIds = section.orderedSoundIds.filter((id) => ids.includes(id));
        });

        break;
    }
  };

  return {
    /** Returns false when there are as many as Discord allows. */
    addFavorite: (kind: FavoriteKind, key: string) => {
      if (getFavorites(getSettings(), kind).length >= MAX_FAVORITES) {
        return false;
      }

      change(kind, (keys) => (keys.includes(key) ? keys : [...keys, key]));

      return true;
    },

    removeFavorite: (kind: FavoriteKind, key: string) => change(kind, (keys) => keys.filter((other) => other !== key)),

    /** Puts a favorite emoji in the place of another one. */
    moveFavoriteEmoji: (key: string, targetKey: string) => {
      change('emoji', (keys) => {
        const target = keys.indexOf(targetKey);

        return target < 0 || !keys.includes(key)
          ? keys
          : keys.filter((other) => other !== key).toSpliced(target, 0, key);
      });
    },

    /** Returns false when there's no space for more. */
    addFavoriteGif: (gif: FavoriteGif) => {
      let hasSpace = true;

      edit('frecency', 'favoriteGifs', (section) => {
        hasSpace = addFavoriteGif(section as Section<'frecency', 'favoriteGifs'>, gif);

        return hasSpace ? undefined : false;
      });

      return hasSpace;
    },

    removeFavoriteGif: (url: string) => {
      edit('frecency', 'favoriteGifs', (section) => {
        delete section.gifs[url];
      });
    },
  };
};
