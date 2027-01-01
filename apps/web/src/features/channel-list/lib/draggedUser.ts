import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';

interface DraggedUser {
  userId: string;
  guildId: string;
  fromChannelId: string;

  /** The voice channel under the mouse that would take them. */
  overChannelId: string | null;
}

/** Someone who's dragged to another voice channel. */
const store = createStore<{ dragged: DraggedUser | null }>(() => ({ dragged: null }));

export const startDrag = (user: Omit<DraggedUser, 'overChannelId'>) => {
  store.setState({ dragged: { ...user, overChannelId: null } });
};

export const endDrag = () => store.setState({ dragged: null });

export const dragOver = (overChannelId: string | null) => {
  const { dragged } = store.getState();

  if (dragged && dragged.overChannelId !== overChannelId) {
    store.setState({ dragged: { ...dragged, overChannelId } });
  }
};

export const getDragged = () => store.getState().dragged;

export const useIsDraggedOver = (channelId: string) => {
  return useStore(store, ({ dragged }) => dragged?.overChannelId === channelId);
};
