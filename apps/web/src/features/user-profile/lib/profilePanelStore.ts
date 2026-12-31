import { useStore } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

interface ProfilePanelState {
  isShown: boolean;
}

const store = createStore<ProfilePanelState>()(
  persist((): ProfilePanelState => ({ isShown: true }), {
    name: 'discord-react:profile-panel',
    storage: createJSONStorage(() => localStorage),
  }),
);

/** Whether the user wants to see the profile next to a DM. It's the same for every DM. */
export const useProfilePanelShown = () => useStore(store, ({ isShown }) => isShown);

export const toggleProfilePanel = () => store.setState(({ isShown }) => ({ isShown: !isShown }));
