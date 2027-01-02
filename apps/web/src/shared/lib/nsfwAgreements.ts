import { useStore } from 'zustand';
import { persist } from 'zustand/middleware';
import { createServerStorage } from '@/shared/lib/server/serverStorage';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from './clearOnLogout';

/** The ids of servers where the user said that they want to see age-restricted channels. */
const store = createStore<Record<string, boolean>>()(
  persist(() => ({}), {
    name: 'discord-react:nsfw-agreements',
    storage: createServerStorage(),
  }),
);

clearOnLogout(store);

export const agreeToNsfw = (guildId: string) => store.setState({ [guildId]: true });

export const hasAgreedToNsfw = (guildId: string | null | undefined) => store.getState()[guildId ?? ''] ?? false;

export const useHasAgreedToNsfw = (guildId: string | null | undefined) => {
  return useStore(store, (servers) => servers[guildId ?? ''] ?? false);
};
