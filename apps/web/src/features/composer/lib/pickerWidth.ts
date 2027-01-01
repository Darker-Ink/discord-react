import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';
import { MIN_EXPRESSION_PICKER_WIDTH } from 'discord-mana';

/** How wide the user made the picker for GIFs, stickers and emojis, in pixels. */
export const pickerWidthStore = createStore<{ width: number }>()(
  persist(() => ({ width: MIN_EXPRESSION_PICKER_WIDTH }), {
    name: 'discord-react:picker-width',
    storage: createJSONStorage(() => localStorage),
  }),
);

export const setPickerWidth = (width: number) => {
  pickerWidthStore.setState({ width: Math.max(width, MIN_EXPRESSION_PICKER_WIDTH) });
};
