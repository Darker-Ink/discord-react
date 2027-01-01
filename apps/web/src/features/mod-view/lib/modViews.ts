import { omit, type SearchFilters } from '@discord/core';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';

/** What moderators can see of someone: an overview, and a page for each part of it. */
export type ModViewPage =
  | { type: 'info' }
  | { type: 'permissions' }
  | { type: 'log' }

  /** What they wrote, or only some of it. */
  | { type: 'messages'; filters: SearchFilters };

export interface ModView {
  userId: string;
  page: ModViewPage;
}

const INFO: ModViewPage = { type: 'info' };

/** By server. It stays open in all of its channels. */
const store = createStore<Record<string, ModView>>()(() => ({}));

clearOnLogout(store);

export const useModView = (guildId: string | null | undefined): ModView | undefined => {
  return useStore(store, (views) => views[guildId ?? '']);
};

export const openModView = (guildId: string, userId: string) => store.setState({ [guildId]: { userId, page: INFO } });

export const closeModView = (guildId: string) => store.setState((views) => omit(views, guildId), true);

export const showModViewPage = (guildId: string, page: ModViewPage) => {
  store.setState((views) => (views[guildId] ? { [guildId]: { ...views[guildId], page } } : {}));
};

export const showModViewInfo = (guildId: string) => showModViewPage(guildId, INFO);
