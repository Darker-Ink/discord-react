import { useStore } from 'zustand';
import { persist } from 'zustand/middleware';
import { createServerStorage } from '@/shared/lib/server/serverStorage';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';

/** Folder id to whether it's open. Discord doesn't sync this either. */
const store = createStore<Record<string, boolean>>()(
  persist(() => ({}), {
    name: 'discord-react:open-folders',
    storage: createServerStorage(),
  }),
);

clearOnLogout(store);

export const useIsFolderOpen = (folderId: string) => useStore(store, (folders) => folders[folderId] ?? false);

export const useHasOpenFolders = () => useStore(store, (folders) => Object.values(folders).includes(true));

export const isFolderOpen = (folderId: string) => store.getState()[folderId] ?? false;

export const setFolderOpen = (folderId: string, isOpen: boolean) => store.setState({ [folderId]: isOpen });

export const closeAllFolders = () => store.setState({}, true);
