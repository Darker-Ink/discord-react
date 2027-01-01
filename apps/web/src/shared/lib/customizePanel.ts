import { createStore } from 'zustand/vanilla';

/** What can be next to the app to change how it looks. */
export type CustomizePanel = 'color-themes' | 'custom-theme' | 'app-icon';

interface CustomizePanelState {
  panel: CustomizePanel | null;

  /** The panel it was opened from. Going back leads there, and to the settings without one. */
  openedFrom: CustomizePanel | null;
}

export const customizePanelStore = createStore<CustomizePanelState>(() => ({ panel: null, openedFrom: null }));

export const openCustomizePanel = (panel: CustomizePanel) => {
  customizePanelStore.setState((state) => ({ panel, openedFrom: state.panel }));
};

export const closeCustomizePanel = () => customizePanelStore.setState({ panel: null, openedFrom: null });
