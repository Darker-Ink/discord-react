import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

export interface Position {
  x: number;
  y: number;
}

/** The size of the window with its button to see the camera. */
const WIDTH = 232;
const HEIGHT = 315;

/** More calls at once don't cover each other. */
const CASCADE = 10;

/** Where the user left the window of a call. */
const store = createStore<{ position: Position | null }>()(
  persist(() => ({ position: null as Position | null }), {
    name: 'discord-react:incoming-call',
    storage: createJSONStorage(() => localStorage),
  }),
);

export const savePosition = (position: Position) => store.setState({ position });

/** Where the window of a call opens, with its place in the list of calls. */
export const getStartPosition = (index: number): Position => {
  const { innerWidth, innerHeight } = window;
  const { position } = store.getState();
  const isOnScreen = position !== null && position.x + WIDTH < innerWidth && position.y + HEIGHT < innerHeight;
  const { x, y } = isOnScreen ? position : { x: (innerWidth - WIDTH) / 2, y: (innerHeight - HEIGHT) / 2 };

  return { x: x + index * CASCADE, y: y + index * CASCADE };
};
