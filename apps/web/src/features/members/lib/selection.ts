import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';

/** The people who were picked in the table, by server. */
const store = createStore<Record<string, ReadonlySet<string>>>()(() => ({}));

clearOnLogout(store);

const NOBODY: ReadonlySet<string> = new Set();

export const useSelection = (guildId: string) => useStore(store, (selections) => selections[guildId] ?? NOBODY);

const getSelection = (guildId: string) => store.getState()[guildId] ?? NOBODY;

export const selectMembers = (guildId: string, userIds: string[]) => {
  store.setState({ [guildId]: new Set([...getSelection(guildId), ...userIds]) });
};

export const unselectMember = (guildId: string, userId: string) => {
  store.setState({ [guildId]: new Set([...getSelection(guildId)].filter((id) => id !== userId)) });
};

export const clearSelection = (guildId: string) => store.setState({ [guildId]: NOBODY });
