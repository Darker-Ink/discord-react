import { useStore } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';

/** Folder id to whether it's open. Discord doesn't sync this either. */
const store = createStore<Record<string, boolean>>()(
  persist(() => ({}), {
    name: 'discord-react:open-folders',
    storage: createJSONStorage(() => localStorage),
  }),
);

clearOnLogout(store);

export const useIsFolderOpen = (folderId: string) => useStore(store, (folders) => folders[folderId] ?? false);

export const useHasOpenFolders = () => useStore(store, (folders) => Object.values(folders).includes(true));

export const isFolderOpen = (folderId: string) => store.getState()[folderId] ?? false;

export const setFolderOpen = (folderId: string, isOpen: boolean) => store.setState({ [folderId]: isOpen });

export const closeAllFolders = () => store.setState({}, true);
