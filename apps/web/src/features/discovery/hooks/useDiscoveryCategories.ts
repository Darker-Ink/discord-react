import type { DiscoveryCategory } from '@discord/core';
import { intl, t, useLocale } from '@discord/i18n';
import { useEffect } from 'react';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { ALL_CATEGORIES } from '@/features/discovery/lib/serverDiscovery';
import { client } from '@/shared/lib/client';

const categoryStore = createStore<{ locale: string | null; categories: DiscoveryCategory[] }>()(() => ({
  locale: null,
  categories: [],
}));

const load = async (locale: string) => {
  if (categoryStore.getState().locale === locale) {
    return;
  }

  try {
    categoryStore.setState({ locale, categories: await client.discovery.getCategories(locale) });
  } catch {
    // They have no names then, the next visit tries again.
  }
};

/** Gets what a category is called. */
export const useCategoryName = () => {
  const locale = useLocale();
  const categories = useStore(categoryStore, (state) => state.categories);

  useEffect(() => void load(locale), [locale]);

  return (categoryId: number) => {
    return categoryId === ALL_CATEGORIES
      ? intl.string(t.GUILD_DISCOVERY_ALL_CATEGORY_FILTER)
      : (categories.find(({ id }) => id === categoryId)?.name ?? '');
  };
};
