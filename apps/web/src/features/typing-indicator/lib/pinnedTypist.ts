import type { TypingStyle } from '@discord/core';
import { createStore } from 'zustand/vanilla';

export interface CustomTypist {
  userId: string;
  name: string;
  style: TypingStyle;
}

interface PinnedTypist {
  channelId: string;
  typist: CustomTypist;
}

/** Whose typing indicator is open in a popout. The line stays as it is meanwhile, also when they stop typing. */
export const pinnedTypistStore = createStore<{ pinned: PinnedTypist | null }>(() => ({ pinned: null }));

export const pinTypist = (pinned: PinnedTypist) => pinnedTypistStore.setState({ pinned });
export const unpinTypist = () => pinnedTypistStore.setState({ pinned: null });
