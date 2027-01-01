import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

/** In pixels. */
interface Place {
  x: number;
  y: number;
  width: number;
  height: number;
  isOnTop: boolean;
}

/** Where each window was last. */
const store = createStore<Record<string, Place>>()(
  persist((): Record<string, Place> => ({}), {
    name: 'discord-react:popout-windows',
    storage: createJSONStorage(() => localStorage),
  }),
);

export const getSavedPlace = (key: string): Place | undefined => store.getState()[key];

export const savePlace = (key: string, { screenX, screenY, innerWidth, innerHeight }: Window, isOnTop: boolean) => {
  store.setState({ [key]: { x: screenX, y: screenY, width: innerWidth, height: innerHeight, isOnTop } });
};
