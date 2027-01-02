import { HOUR } from '@discord/core';
import { persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';
import { createServerStorage } from '@/shared/lib/server/serverStorage';

/** A bar that the user closed comes back after this. */
const PAUSE = 3 * HOUR;

/** Until when no bar about raids is shown, in milliseconds. */
export const raidBarStore = createStore<{ hiddenUntil: number }>()(
  persist(() => ({ hiddenUntil: 0 }), {
    name: 'discord-react:raid-bars',
    storage: createServerStorage(),
  }),
);

clearOnLogout(raidBarStore);

export const hideRaidBars = () => raidBarStore.setState({ hiddenUntil: Date.now() + PAUSE });
