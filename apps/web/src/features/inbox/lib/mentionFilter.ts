import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';
import { client } from '@/shared/lib/client';
import { getOpenGuildId } from '@/shared/lib/routes';

interface MentionChoice {
  everyone: boolean;
  roles: boolean;

  /** Otherwise only the server that's open. Without one it's the same. */
  allServers: boolean;
}

/** What the user picked on this device, like in Discord. */
export const mentionFilterStore = createStore<MentionChoice>()(
  persist((): MentionChoice => ({ everyone: true, roles: true, allServers: true }), {
    name: 'discord-react:mention-filter',
    storage: createJSONStorage(() => localStorage),
  }),
);

const getGuildId = () => (mentionFilterStore.getState().allServers ? null : (getOpenGuildId() ?? null));

const load = () => {
  const { everyone, roles } = mentionFilterStore.getState();

  void client.inbox.loadMentions({ everyone, roles, guildId: getGuildId() });
};

/** When the list opens. The open server can be another one than the last time. */
export const loadMissingMentions = () => {
  const { isLoaded, filter } = client.stores.recentMentions.getState();

  if (!isLoaded || filter.guildId !== getGuildId()) {
    load();
  }
};

export const toggleMentionFilter = (key: keyof MentionChoice) => {
  mentionFilterStore.setState((state) => ({ [key]: !state[key] }));
  load();
};
