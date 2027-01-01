import { createStore } from 'zustand';

interface OpenedPackState {
  /** The pack to show in the sticker picker of a channel. Null once it's shown. */
  opened: { channelId: string; packId: string } | null;
}

export const openedPackStore = createStore<OpenedPackState>(() => ({ opened: null }));

/** Opens the sticker picker of a channel on a pack. */
export const openStickerPack = (channelId: string, packId: string) => {
  openedPackStore.setState({ opened: { channelId, packId } });
};

/** The pack that was asked for, which it forgets then. */
export const takeOpenedPack = (channelId: string) => {
  const { opened } = openedPackStore.getState();

  if (opened?.channelId !== channelId) {
    return null;
  }

  openedPackStore.setState({ opened: null });

  return opened.packId;
};
