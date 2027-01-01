import { useStore } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';

/** The ids of servers where the voice channels that the user didn't pick are shown too. */
const store = createStore<Record<string, boolean>>()(
  persist(() => ({}), {
    name: 'discord-react:expanded-voice',
    storage: createJSONStorage(() => localStorage),
  }),
);

clearOnLogout(store);

export const setVoiceExpanded = (guildId: string, isExpanded: boolean) => {
  store.setState({ [guildId]: isExpanded });
};

export const useIsVoiceExpanded = (guildId: string) => useStore(store, (servers) => servers[guildId] ?? false);
