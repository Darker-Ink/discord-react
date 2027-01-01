import { useStore } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

export type Corner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

/** `call` is the one outside of the call's screen, and `preview` is for the cameras over a large tile. */
export type FloatingWindow = 'call' | 'preview';

interface WindowState {
  corner: Corner;

  /** In pixels. */
  width: number;
}

/** In pixels. */
export const WINDOW_WIDTHS: Record<FloatingWindow, { min: number; max: number }> = {
  call: { min: 200, max: 960 },
  preview: { min: 160, max: 480 },
};

const WIDTH_STEP = 40;

const store = createStore<Record<FloatingWindow, WindowState>>()(
  persist(
    (): Record<FloatingWindow, WindowState> => ({
      call: { corner: 'bottom-right', width: 320 },
      preview: { corner: 'bottom-right', width: 160 },
    }),
    { name: 'discord-react:floating-windows', storage: createJSONStorage(() => localStorage) },
  ),
);

export const useFloatingWindow = (name: FloatingWindow) => useStore(store, (windows) => windows[name]);

export const setFloatingWindow = (name: FloatingWindow, change: Partial<WindowState>) => {
  store.setState((windows) => ({ [name]: { ...windows[name], ...change } }));
};

/** Windows only have some sizes. */
export const snapWidth = (width: number, min: number, max: number) => {
  return Math.max(min, Math.min(max, WIDTH_STEP * Math.round(width / WIDTH_STEP)));
};
