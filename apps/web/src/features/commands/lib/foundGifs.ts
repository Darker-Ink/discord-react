import type { Gif } from '@discord/core';
import { intl } from '@discord/i18n';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';
import { client } from '@/shared/lib/client';

const LIMIT = 20;

/** It's only searched after the user stops typing for this long. */
const DELAY = 300;

/** By what was searched. Null while it loads. What failed isn't here, it can be searched again. */
const store = createStore<Record<string, Gif[] | null>>(() => ({}));

clearOnLogout(store);

let timeout: ReturnType<typeof setTimeout>;

const search = async (query: string) => {
  try {
    const gifs = await client.gifs.search(query, { format: 'webp', locale: intl.currentLocale, limit: LIMIT });

    store.setState({ [query]: gifs });
  } catch {
    const { [query]: _failed, ...others } = store.getState();

    store.setState(others, true);
  }
};

/** Searches for what wasn't searched before. */
export const findGifs = (query: string) => {
  if (store.getState()[query]) {
    return;
  }

  if (store.getState()[query] === undefined) {
    store.setState({ [query]: null });
  }

  clearTimeout(timeout);
  timeout = setTimeout(() => void search(query), DELAY);
};

export const useFoundGifs = () => useStore(store);
