import type { GifCategory } from '@discord/core';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';
import { client } from '@/shared/lib/client';
import { getGifOptions } from './gifOptions';

interface GifCategories {
  /** What the tile of the trending GIFs shows. */
  trendingSrc: string | null;

  categories: GifCategory[];
}

/** What the picker starts with. Kept, so that it's there at once the next time. */
export const gifCategoriesStore = createStore<GifCategories>(() => ({ trendingSrc: null, categories: [] }));

clearOnLogout(gifCategoriesStore);

export const loadGifCategories = async () => {
  if (gifCategoriesStore.getState().categories.length > 0) {
    return;
  }

  const { categories, gifs } = await client.gifs.getCategories(getGifOptions());

  gifCategoriesStore.setState({ categories, trendingSrc: gifs.at(0)?.src ?? null });
};
