import { createStore } from 'zustand/vanilla';

/** A page is ready right away. The desktop app downloads its update first. */
export type UpdateState = 'none' | 'downloading' | 'ready';

export const updateStore = createStore<{ state: UpdateState }>(() => ({ state: 'none' }));
