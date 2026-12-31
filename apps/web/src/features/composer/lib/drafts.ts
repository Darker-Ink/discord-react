import { omit } from '@discord-react/core';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';

/** Channel id to what's in its input. */
export const draftStore = createStore<Record<string, string>>()(
  persist(() => ({}), {
    name: 'discord-react:drafts',
    storage: createJSONStorage(() => localStorage),
  }),
);

export const setDraft = (channelId: string, text: string) => {
  const others = omit(draftStore.getState(), channelId);

  draftStore.setState(text === '' ? others : { ...others, [channelId]: text }, true);
};

clearOnLogout(draftStore);
