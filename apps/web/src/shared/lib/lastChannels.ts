import { useStore } from 'zustand';
import { persist } from 'zustand/middleware';
import { createServerStorage } from '@/shared/lib/server/serverStorage';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from './clearOnLogout';
import { DIRECT_MESSAGES } from './routes';

/** Server id (or `DIRECT_MESSAGES`) to the channel that was open there last. */
const store = createStore<Record<string, string>>()(
  persist(() => ({}), {
    name: 'discord-react:last-channels',
    storage: createServerStorage(),
  }),
);

clearOnLogout(store);

export const getLastChannel = (guildId: string | null) => store.getState()[guildId ?? DIRECT_MESSAGES];

export const setLastChannel = (guildId: string | null, channelId: string) => {
  store.setState({ [guildId ?? DIRECT_MESSAGES]: channelId });
};

export const useLastChannel = (guildId: string | null) => {
  return useStore(store, (channels) => channels[guildId ?? DIRECT_MESSAGES]);
};
