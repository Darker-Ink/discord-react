import { isThread } from '@discord/core';
import { client } from '@/shared/lib/client';

/** Where a thread opens: its first message the first time, and the last read one when there's something new. */
export type ThreadStart = { place: 'top' | 'unread'; messageId: string };

/** Null when it opens at the newest message, like every other channel. */
export const getThreadStart = (channelId: string): ThreadStart | null => {
  const channel = client.stores.channels.getState().channels[channelId];
  const readState = client.stores.readStates.getState().readStates.get(channelId);

  if (!channel || !isThread(channel)) {
    return null;
  }

  if (!readState?.isSaved) {
    return { place: 'top', messageId: channelId };
  }

  return readState.lastReadId && client.unreads.hasNewMessages(channel, readState)
    ? { place: 'unread', messageId: readState.lastReadId }
    : null;
};
