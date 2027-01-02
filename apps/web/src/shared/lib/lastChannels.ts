import { useStore } from 'zustand';
import { persist } from 'zustand/middleware';
import { createServerStorage } from '@/shared/lib/server/serverStorage';
import { createStore } from 'zustand/vanilla';
import { client } from './client';
import { clearOnLogout } from './clearOnLogout';
import { DIRECT_MESSAGES } from './routes';

/** Server id (or `DIRECT_MESSAGES`) to the channel that was open there last. */
const store = createStore<Record<string, string>>()(
  persist(() => ({}), {
    name: 'discord-react:last-channels',
    storage: createServerStorage(),
  }),
);

/** The server that was open last. */
const guildStore = createStore<{ lastId: string | null }>()(
  persist((): { lastId: string | null } => ({ lastId: null }), {
    name: 'discord-react:last-server',
    storage: createServerStorage(),
  }),
);

clearOnLogout(store);
clearOnLogout(guildStore);

export const getLastChannel = (guildId: string | null) => store.getState()[guildId ?? DIRECT_MESSAGES];

export const setLastChannel = (guildId: string | null, channelId: string) => {
  store.setState({ [guildId ?? DIRECT_MESSAGES]: channelId });

  if (guildId) {
    guildStore.setState({ lastId: guildId });
  }
};

/** Null without one, or when the user isn't in it anymore. */
export const getLastGuildId = () => {
  const { lastId } = guildStore.getState();

  return lastId && client.stores.guilds.getState().guilds[lastId] ? lastId : null;
};

export const useLastChannel = (guildId: string | null) => {
  return useStore(store, (channels) => channels[guildId ?? DIRECT_MESSAGES]);
};
