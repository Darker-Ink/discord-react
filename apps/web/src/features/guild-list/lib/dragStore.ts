import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import type { DropPlace, DropTarget } from './moveEntry';

interface DragState {
  /** The server or folder that's being dragged. */
  draggedId: string | null;

  /** Where it would land. */
  target: DropTarget | null;
}

const IDLE: DragState = { draggedId: null, target: null };

const store = createStore<DragState>(() => IDLE);

export const getDrag = store.getState;

export const startDrag = (draggedId: string) => store.setState({ draggedId, target: null });

export const setDropTarget = (target: DropTarget | null) => store.setState({ target });

export const endDrag = () => store.setState(IDLE);

export const useIsDragged = (id: string) => useStore(store, ({ draggedId }) => draggedId === id);

export const useDropPlace = (id: string): DropPlace | null => {
  return useStore(store, ({ target }) => (target?.id === id ? target.place : null));
};
