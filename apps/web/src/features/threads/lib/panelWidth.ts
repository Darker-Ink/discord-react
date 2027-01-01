import { useStore } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

/** In pixels. */
export const MIN_PANEL_WIDTH = 450;

const DEFAULT_WIDTH = 480;

const store = createStore<{ width: number }>()(
  persist(() => ({ width: DEFAULT_WIDTH }), {
    name: 'discord-react:thread-panel-width',
    storage: createJSONStorage(() => localStorage),
  }),
);

export const usePanelWidth = () => useStore(store, ({ width }) => width);

export const setPanelWidth = (width: number) => store.setState({ width });
