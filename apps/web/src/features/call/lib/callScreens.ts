import { useStore } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

interface CallScreensState {
  /** By channel. Whether only people with a camera or a shared screen are shown. */
  videoOnly: Record<string, boolean>;

  /** By channel. Whether the row under the large tile is hidden. */
  hiddenRows: Record<string, boolean>;
}

const store = createStore<CallScreensState>()(
  persist((): CallScreensState => ({ videoOnly: {}, hiddenRows: {} }), {
    name: 'discord-react:call-screens',
    storage: createJSONStorage(() => localStorage),
    partialize: ({ videoOnly }) => ({ videoOnly }),
  }),
);

export const useIsVideoOnly = (channelId: string) => useStore(store, ({ videoOnly }) => videoOnly[channelId] ?? false);

export const setVideoOnly = (channelId: string, isVideoOnly: boolean) => {
  store.setState(({ videoOnly }) => ({ videoOnly: { ...videoOnly, [channelId]: isVideoOnly } }));
};

export const useIsRowHidden = (channelId: string) =>
  useStore(store, ({ hiddenRows }) => hiddenRows[channelId] ?? false);

export const setRowHidden = (channelId: string, isHidden: boolean) => {
  store.setState(({ hiddenRows }) => ({ hiddenRows: { ...hiddenRows, [channelId]: isHidden } }));
};
