import { GifType, type FavoriteGif, type Gif } from '@discord/core';

/** A GIF in the picker, or one in a message. */
export interface ShownGif {
  /** The page it's from, or the file itself. It's what gets sent. */
  url: string;

  src: string;
  isVideo: boolean;
  width: number;
  height: number;

  /** An image of a GIF whose `src` is a video. Favorites keep this one. */
  imageSrc?: string;
}

const VIDEO_FILE = /\.(mp4|webm)(\?|$)/i;
const IMAGE_FILE = /\.(webp|avif|gif)(\?|$)/i;
const DISCORD_HOST = /(^|\.)(discordapp\.(com|net)|discord\.com)$/;

/** Discord's links stop working after a while, and get new ones. */
const SIGNATURE = ['ex', 'is', 'hm'];

const toDiscordUrl = (address: string) => {
  const url = URL.parse(address, location.href);

  return url && DISCORD_HOST.test(url.hostname) ? url : null;
};

export const isVideoFile = (src: string) => VIDEO_FILE.test(src);

/** Discord's servers make smaller animated images of theirs. */
export const getAnimatedSrc = (src: string) => {
  const url = toDiscordUrl(src);

  if (!url || !IMAGE_FILE.test(url.pathname)) {
    return src;
  }

  if (!url.pathname.toLowerCase().endsWith('.webp')) {
    url.searchParams.set('format', 'webp');
  }

  url.searchParams.set('animated', 'true');

  return url.toString();
};

/** What a favorite is saved under. */
export const getFavoriteKey = (address: string) => {
  const url = toDiscordUrl(address);

  if (!url) {
    return address;
  }

  SIGNATURE.forEach((name) => url.searchParams.delete(name));

  return url.toString();
};

export const fromSearch = ({ url, src, gif_src, width, height }: Gif): ShownGif => ({
  url,
  src,
  isVideo: isVideoFile(src),
  width,
  height,
  imageSrc: gif_src,
});

export const fromFavorite = ({ url, src, format, width, height }: FavoriteGif): ShownGif => ({
  url,
  src,
  isVideo: format === GifType.GIF_TYPE_VIDEO,
  width,
  height,
});

export const toFavorite = ({ url, src, isVideo, width, height, imageSrc }: ShownGif): FavoriteGif => {
  const saved = imageSrc && (isVideoFile(src) || toDiscordUrl(src)) ? imageSrc : src;
  const isImage = !isVideo || IMAGE_FILE.test(saved);

  return {
    url: getFavoriteKey(url),
    src: isImage ? getAnimatedSrc(saved) : saved,
    format: isImage ? GifType.GIF_TYPE_IMAGE : GifType.GIF_TYPE_VIDEO,
    width,
    height,
  };
};

const toWords = (text: string) => text.toLowerCase().replace(/[-_]/g, '');

/** Favorites have no title, but the address says what they are. */
export const filterFavorites = (gifs: ShownGif[], query: string) => {
  const words = toWords(query).replaceAll(' ', '');

  return gifs.filter(({ url }) => toWords(url).includes(words));
};
