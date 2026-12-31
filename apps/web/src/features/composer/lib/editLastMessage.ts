import { canEditMessage } from '@discord-react/core';
import { client } from '@/shared/lib/client';
import { startEditing } from './composerStore';

/** Returns false when the user has no message here that can be edited. */
export const editLastMessage = (channelId: string) => {
  const userId = client.stores.currentUser.getState().user?.id;
  const messages = client.stores.messages.getState().histories[channelId]?.messages;
  const message = messages?.findLast((candidate) => canEditMessage(candidate, userId));

  if (message) {
    startEditing(channelId, message.id);
  }

  return message !== undefined;
};
