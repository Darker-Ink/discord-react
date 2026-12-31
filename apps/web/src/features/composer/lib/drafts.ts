import { omit } from '@discord-react/core';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';
import { client } from '@/shared/lib/client';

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

// They're only for the account that wrote them.
client.subscribe('LOGOUT', () => draftStore.setState({}, true));
