import type { UpdateState } from '@discord/core';
import { createStore } from 'zustand/vanilla';

export const updateStore = createStore<{ state: UpdateState }>(() => ({ state: 'none' }));
