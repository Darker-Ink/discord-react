import { omit } from '@discord-react/core';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';
import { client } from '@/shared/lib/client';

export type ThreadPanel =
  | { type: 'thread'; threadId: string }

  /** `messageId` is the message that it starts from. */
  | { type: 'new'; messageId?: string };

/** By channel id. They're still open when the user comes back to the channel. */
const store = createStore<Record<string, ThreadPanel>>()(() => ({}));

clearOnLogout(store);

export const useThreadPanel = (channelId: string): ThreadPanel | undefined => {
  return useStore(store, (panels) => panels[channelId]);
};

export const getThreadPanel = (channelId: string): ThreadPanel | undefined => store.getState()[channelId];

/** Opens it next to the channel. */
export const showThreadPanel = (channelId: string, panel: ThreadPanel) => store.setState({ [channelId]: panel });

export const hideThreadPanel = (channelId: string) => store.setState((panels) => omit(panels, channelId), true);

/** What was written for the channel goes with the new thread. */
const moveDraft = (channelId: string) => {
  const { message, thread } = client.stores.drafts.getState().drafts[channelId] ?? {};

  if (message && !thread) {
    client.drafts.clear(channelId);
    client.drafts.save(channelId, message.text, 'thread');
  }
};

export const openNewThread = (channelId: string, messageId?: string) => {
  moveDraft(channelId);

  // The name was for another message.
  if (client.stores.drafts.getState().threads[channelId]?.parentMessageId !== messageId) {
    client.drafts.saveThread(channelId, { name: '', parentMessageId: messageId });
  }

  showThreadPanel(channelId, { type: 'new', messageId });
};
