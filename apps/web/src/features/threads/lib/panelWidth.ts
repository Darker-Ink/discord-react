import { useStore } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

/** In pixels. */
export const MIN_PANEL_WIDTH = 450;

const DEFAULT_WIDTH = 480;

/** What can be next to a page. Each kind keeps its own width. */
export type PanelKind = 'thread' | 'messageRequest' | 'call' | 'guide';

const store = createStore<Record<PanelKind, number>>()(
  persist(
    () => ({ thread: DEFAULT_WIDTH, messageRequest: MIN_PANEL_WIDTH, call: DEFAULT_WIDTH, guide: DEFAULT_WIDTH }),
    {
      name: 'discord-react:panel-widths',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

export const usePanelWidth = (kind: PanelKind) => useStore(store, (widths) => widths[kind]);

export const setPanelWidth = (kind: PanelKind, width: number) => store.setState({ [kind]: width });
