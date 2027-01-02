import { isCategory } from '@discord/core';
import { isCallChatOpen, setCallChatOpen } from '@/features/call';
import { composerStore, removeSticker, stopEditing, stopReply } from '@/features/composer';
import { goToListEnd } from '@/features/messages';
import { closeThread, getThreadPanel, hideThreadPanel } from '@/features/threads';
import { client } from '@/shared/lib/client';

const getChannel = (channelId: string | undefined) => client.stores.channels.getState().channels[channelId ?? ''];

/** Ends what the user does in the input of a channel. */
const stopWriting = (channelId: string) => {
  const { editing, replies, stickers } = composerStore.getState();

  if (editing?.channelId === channelId) {
    stopEditing();
  } else if (replies[channelId]) {
    stopReply(channelId);
  } else if (stickers[channelId]) {
    removeSticker(channelId);
  } else {
    return false;
  }

  return true;
};

/** Goes to the newest message and marks the channel as read. Returns false when neither was needed. */
const read = (channelId: string) => {
  const channel = getChannel(channelId);

  if (!channel || isCategory(channel)) {
    return false;
  }

  const readState = client.stores.readStates.getState().readStates.get(channelId);
  const isBehind = client.stores.messages.getState().histories[channelId]?.hasMoreAfter ?? false;
  const isUnread = client.unreads.hasNewMessages(channel, readState) || (readState?.mentionCount ?? 0) > 0;

  if (isBehind) {
    goToListEnd(channelId);
  }

  if (isUnread) {
    void client.readStates.markRead(channelId);
  }

  return isBehind || isUnread;
};

/** One thing for each press: first what the user writes ends, then what's new is read, and then what's open next to the channel closes. */
export const readChannel = (channelId: string) => {
  const panel = getThreadPanel(channelId);
  const thread = panel?.type === 'thread' ? getChannel(panel.threadId) : undefined;

  if (stopWriting(channelId) || (thread && stopWriting(thread.id))) {
    return;
  }

  if (panel?.type === 'new') {
    hideThreadPanel(channelId);

    return;
  }

  const wasBehind = read(channelId);
  const wasThreadBehind = thread !== undefined && read(thread.id);

  if (thread && !wasBehind && !wasThreadBehind) {
    closeThread(thread);
  } else if (isCallChatOpen(channelId) && !wasBehind) {
    setCallChatOpen(channelId, false);
  } else {
    goToListEnd(channelId);

    if (thread) {
      goToListEnd(thread.id);
    }
  }
};
