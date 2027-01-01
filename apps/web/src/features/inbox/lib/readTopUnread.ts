import { inboxStore } from '@/shared/lib/inbox';
import { client } from '@/shared/lib/client';

/** Marks the first open channel in the list as read. Only while the list is there. */
export const readTopUnread = () => {
  const first = client.stores.unreadInbox.getState().entries.find((entry) => !entry.isCollapsed && !entry.isRead);

  if (inboxStore.getState().isOpen && first) {
    void client.inbox.readUnread(first);
  }
};
