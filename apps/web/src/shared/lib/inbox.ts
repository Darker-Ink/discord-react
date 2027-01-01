import type { InboxTab } from '@discord/core';
import { createStore } from 'zustand/vanilla';
import { client } from './client';

interface InboxState {
  isOpen: boolean;

  /** When it was opened the last time, in milliseconds. */
  openedAt: number;
}

const OPENED_AT_KEY = 'discord-react:inbox-opened-at';

/** Its own file, because messages tell the inbox what was saved and the inbox shows messages. */
export const inboxStore = createStore<InboxState>(() => ({
  isOpen: false,
  openedAt: Number(localStorage.getItem(OPENED_AT_KEY)),
}));

/** What was due until now isn't announced anymore. */
export const dismissOverdue = () => {
  const openedAt = Date.now();

  localStorage.setItem(OPENED_AT_KEY, String(openedAt));
  inboxStore.setState({ openedAt });
};

/** Without a tab it's the one from the last time. */
export const openInbox = (tab?: InboxTab) => {
  if (tab !== undefined) {
    client.settings.set('inboxTab', tab);
  }

  dismissOverdue();
  inboxStore.setState({ isOpen: true });
};

export const closeInbox = () => inboxStore.setState({ isOpen: false });

export const toggleInbox = () => (inboxStore.getState().isOpen ? closeInbox() : openInbox());
