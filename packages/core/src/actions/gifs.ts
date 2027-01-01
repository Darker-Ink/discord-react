import { Routes } from '@core/constants';
import type { ActionContext } from './context';

export interface Gif {
  id: string;
  title?: string;

  /** The page it's from. This is what's sent. */
  url: string;

  /** In the format that was asked for. */
  src: string;

  gif_src: string;
  preview?: string;
  width: number;
  height: number;
}

export interface GifCategory {
  name: string;
  src: string;
}

export type GifFormat = 'webp' | 'webm' | 'mp4' | 'gif' | 'tinywebm' | 'tinymp4' | 'tinygif' | 'mediumgif';

interface GifOptions {
  format?: GifFormat;
  limit?: number;

  /** Like `en-US`. */
  locale?: string;
}

const DEFAULT_FORMAT: GifFormat = 'webp';
const MAX_SUGGESTIONS = 5;

export const createGifActions = ({ rest }: ActionContext) => ({
  search: (query: string, { format = DEFAULT_FORMAT, limit, locale }: GifOptions = {}) => {
    return rest.get<Gif[]>(Routes.gifs.search, { query: { q: query, media_format: format, limit, locale } });
  },

  /** Other things to search for. */
  getSuggestions: (query: string, { limit = MAX_SUGGESTIONS, locale }: Omit<GifOptions, 'format'> = {}) => {
    return rest.get<string[]>(Routes.gifs.suggest, { query: { q: query, limit, locale } });
  },

  getTrending: ({ format = DEFAULT_FORMAT, limit, locale }: GifOptions = {}) => {
    return rest.get<Gif[]>(Routes.gifs.trendingGifs, { query: { media_format: format, limit, locale } });
  },

  /** What the picker starts with. The only GIF is for the tile of the trending ones. */
  getCategories: ({ format = DEFAULT_FORMAT, locale }: GifOptions = {}) => {
    return rest.get<{ categories: GifCategory[]; gifs: Gif[] }>(Routes.gifs.trending, {
      query: { media_format: format, locale },
    });
  },
});
