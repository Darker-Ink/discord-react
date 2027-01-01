import type { ComponentType } from 'react';
import { createStore } from 'zustand/vanilla';

export interface Layer {
  id: number;
  Component: ComponentType;
}

interface LayersState {
  /** The last one is on top. */
  layers: Layer[];

  /** Asks the one on top whether it can close. */
  onCloseRequest: (() => void) | null;
}

export const layersStore = createStore<LayersState>(() => ({ layers: [], onCloseRequest: null }));

let lastId = 0;

/** Covers the whole app with something. Modals still go over it. */
export const openLayer = async (load: () => Promise<ComponentType>) => {
  const Component = await load();

  lastId += 1;

  const layer = { id: lastId, Component };

  layersStore.setState(({ layers }) => ({ layers: [...layers, layer] }));
};

/** Closes the one on top, without asking. */
export const closeLayer = () => {
  layersStore.setState(({ layers }) => ({ layers: layers.slice(0, -1) }));
};

export const hasLayer = () => layersStore.getState().layers.length > 0;

/** What escape does in the layer that's on top. Gives a function that takes it back. */
export const setCloseRequest = (onCloseRequest: () => void) => {
  layersStore.setState({ onCloseRequest });

  return () => {
    layersStore.setState((state) => (state.onCloseRequest === onCloseRequest ? { onCloseRequest: null } : state));
  };
};
