import type { Channel } from '@discord/core';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import type { DropPlace } from './dropPlace';

interface ChannelTarget extends DropPlace {
  /** The row it's over. */
  id: string;

  /** Where the line is. */
  side: 'before' | 'after';
}

interface ChannelDrag {
  /** The channel or category that's being moved. */
  dragged: Channel | null;

  target: ChannelTarget | null;
}

const IDLE: ChannelDrag = { dragged: null, target: null };

const store = createStore<ChannelDrag>(() => IDLE);

export const getChannelDrag = store.getState;

export const startChannelDrag = (dragged: Channel) => store.setState({ dragged, target: null });

export const setChannelTarget = (target: ChannelTarget | null) => store.setState({ target });

export const endChannelDrag = () => store.setState(IDLE);

export const useDraggedChannel = () => useStore(store, ({ dragged }) => dragged);

/** The side of a row that has the line. */
export const useDropSide = (channelId: string) => {
  return useStore(store, ({ target }) => (target?.id === channelId ? target.side : null));
};
