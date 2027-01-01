import {
  FrecencyUserSettings_FavoriteGIFs as FavoriteGifs,
  FrecencyUserSettings_GIFType as GifType,
  type FrecencyUserSettings_FavoriteGIF as SavedGif,
} from 'discord-protos/dist/discord_protos/discord_users/v1/FrecencyUserSettings';
import type { FrecencySettings } from './messages';

export { GifType };

export type FavoriteKind = 'emoji' | 'sticker' | 'sound';

/** Of emojis, stickers and sounds each. */
export const MAX_FAVORITES = 250;

/** In bytes. Discord has no limit for the number of GIFs. */
const MAX_GIFS_SIZE = 762_880;

export interface FavoriteGif {
  /** The page it's from, or the file itself. It's what gets sent. */
  url: string;

  /** What to show in the picker. */
  src: string;

  format: GifType;
  width: number;
  height: number;
}

/** In the user's order. Custom emojis by id, others by name. */
export const getFavorites = (settings: FrecencySettings | null, kind: FavoriteKind): string[] => {
  switch (kind) {
    case 'emoji':
      return settings?.favoriteEmojis?.emojis ?? [];

    case 'sticker':
      return settings?.favoriteStickers?.stickerIds.map(String) ?? [];

    case 'sound':
      return settings?.favoriteSoundboardSounds?.soundIds.map(String) ?? [];
  }
};

/** The newest first. */
export const getFavoriteGifs = (settings: FrecencySettings | null): FavoriteGif[] => {
  return Object.entries(settings?.favoriteGifs?.gifs ?? {})
    .sort(([, a], [, b]) => b.order - a.order)
    .map(([url, { src, format, width, height }]) => ({ url, src, format, width, height }));
};

/** Returns false when there's no space for it. */
export const addFavoriteGif = (section: FavoriteGifs, { url, src, ...gif }: FavoriteGif) => {
  const saved: SavedGif | undefined = section.gifs[url];
  const orders = Object.values(section.gifs).map(({ order }) => order);

  section.gifs[url] = {
    ...gif,
    src: src.startsWith('//') ? `https:${src}` : src,
    order: Math.max(0, ...orders) + 1,
    categoryIds: saved?.categoryIds ?? [],
  };

  // The hint about favorites isn't needed anymore.
  section.hideTooltip ||= Object.keys(section.gifs).length > 2;

  return FavoriteGifs.toBinary(section).length <= MAX_GIFS_SIZE;
};
