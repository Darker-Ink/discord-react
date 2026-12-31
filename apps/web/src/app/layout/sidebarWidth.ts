import { useStore } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

/** In pixels, with the server list. */
export const MIN_SIDEBAR_WIDTH = 264;
export const MAX_SIDEBAR_WIDTH = 432;

const DEFAULT_WIDTH = 375;

const store = createStore<{ width: number }>()(
  persist(() => ({ width: DEFAULT_WIDTH }), {
    name: 'discord-react:sidebar-width',
    storage: createJSONStorage(() => localStorage),
  }),
);

export const useSidebarWidth = () => useStore(store, ({ width }) => width);

export const setSidebarWidth = (width: number) => {
  store.setState({ width: Math.min(Math.max(width, MIN_SIDEBAR_WIDTH), MAX_SIDEBAR_WIDTH) });
};

export const resetSidebarWidth = () => setSidebarWidth(DEFAULT_WIDTH);
