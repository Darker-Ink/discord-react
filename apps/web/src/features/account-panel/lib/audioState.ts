import { useStore } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

interface AudioState {
  isMuted: boolean;
  isDeafened: boolean;
}

/** Only for this device, like in Discord. */
const store = createStore<AudioState>()(
  persist((): AudioState => ({ isMuted: false, isDeafened: false }), {
    name: 'discord-react:audio',
    storage: createJSONStorage(() => localStorage),
  }),
);

/** Whoever can't hear can't talk either. */
export const useIsMuted = () => useStore(store, ({ isMuted, isDeafened }) => isMuted || isDeafened);

export const useIsDeafened = () => useStore(store, ({ isDeafened }) => isDeafened);

/** Talking again also means hearing again. */
export const toggleMute = () => {
  store.setState(({ isMuted, isDeafened }) => ({ isMuted: !isMuted && !isDeafened, isDeafened: false }));
};

export const toggleDeafen = () => store.setState(({ isDeafened }) => ({ isDeafened: !isDeafened }));
