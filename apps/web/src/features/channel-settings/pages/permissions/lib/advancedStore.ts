import { useStore } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

/** Whether the advanced permissions are open. They stay that way for the next channel. */
const store = createStore<{ isOpen: boolean }>()(
  persist((): { isOpen: boolean } => ({ isOpen: false }), {
    name: 'discord-react:advanced-permissions',
    storage: createJSONStorage(() => localStorage),
  }),
);

export const useAdvancedOpen = () => useStore(store, ({ isOpen }) => isOpen);

export const setAdvancedOpen = (isOpen: boolean) => store.setState({ isOpen });
