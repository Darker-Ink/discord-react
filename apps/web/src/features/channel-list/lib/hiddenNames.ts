import { useStore } from 'zustand';
import { persist } from 'zustand/middleware';
import { createServerStorage } from '@/shared/lib/server/serverStorage';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';

/** The ids of voice channels that only show the avatars of the people in them. */
const store = createStore<Record<string, boolean>>()(
  persist(() => ({}), {
    name: 'discord-react:hidden-voice-names',
    storage: createServerStorage(),
  }),
);

clearOnLogout(store);

export const setNamesHidden = (channelId: string, isHidden: boolean) => store.setState({ [channelId]: isHidden });
export const useHiddenNames = () => useStore(store);
