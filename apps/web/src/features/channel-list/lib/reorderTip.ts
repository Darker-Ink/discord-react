import { persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';
import { createServerStorage } from '@/shared/lib/server/serverStorage';

/** It comes back after a week. */
const HIDDEN_TIME = 7 * 24 * 60 * 60 * 1000;

/** When the user didn't want to hear again why channels can't be moved while some are filtered out. */
const store = createStore<{ hiddenAt: number }>()(
  persist(() => ({ hiddenAt: 0 }), {
    name: 'discord-react:reorder-tip',
    storage: createServerStorage(),
  }),
);

clearOnLogout(store);

export const isReorderTipHidden = () => Date.now() - store.getState().hiddenAt < HIDDEN_TIME;

export const hideReorderTip = () => store.setState({ hiddenAt: Date.now() });
