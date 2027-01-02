import { useStore } from 'zustand';
import { persist } from 'zustand/middleware';
import { createServerStorage } from '@/shared/lib/server/serverStorage';
import { createStore } from 'zustand/vanilla';
import { client } from '@/shared/lib/client';

interface CallScreensState {
  /** Only people with a camera or a shared screen are shown. */
  videoOnly: Record<string, boolean>;

  /** The row under the large tile is hidden. */
  hiddenRows: Record<string, boolean>;

  /** The messages are next to the call. */
  openChats: Record<string, boolean>;

  /** New messages don't show over the call. */
  mutedToasts: Record<string, boolean>;
}

type Flag = keyof CallScreensState;

/** How the user looks at the call of each channel. Only some of it is kept for the next time. */
const store = createStore<CallScreensState>()(
  persist((): CallScreensState => ({ videoOnly: {}, hiddenRows: {}, openChats: {}, mutedToasts: {} }), {
    name: 'discord-react:call-screens',
    storage: createServerStorage(),
    partialize: ({ videoOnly, mutedToasts }) => ({ videoOnly, mutedToasts }),
  }),
);

const createFlag = (flag: Flag) => ({
  use: (channelId: string) => useStore(store, (state) => state[flag][channelId] ?? false),

  get: (channelId: string) => store.getState()[flag][channelId] ?? false,

  set: (channelId: string, isOn: boolean) => {
    store.setState((state) => ({ [flag]: { ...state[flag], [channelId]: isOn } }));
  },
});

export const { use: useIsVideoOnly, set: setVideoOnly } = createFlag('videoOnly');
export const { use: useIsRowHidden, set: setRowHidden } = createFlag('hiddenRows');
export const { use: useIsCallChatOpen, get: isCallChatOpen, set: setCallChatOpen } = createFlag('openChats');
export const { use: useAreToastsMuted, set: setToastsMuted } = createFlag('mutedToasts');

// The chat stays open while the user looks at other channels, until they leave the call.
client.stores.ownVoice.subscribe(({ channelId }, { channelId: previousId }) => {
  if (previousId && !channelId) {
    setCallChatOpen(previousId, false);
  }
});
