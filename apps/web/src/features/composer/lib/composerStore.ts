import { omit, type Sticker } from '@discord/core';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';

interface PendingReply {
  messageId: string;

  /** Whether the author gets pinged. */
  mention: boolean;
}

interface ComposerState {
  /** By channel, so that a reply survives switching channels. */
  replies: Record<string, PendingReply>;

  /** The sticker that goes with the next message. By channel, or by the id of a new thread's uploads. */
  stickers: Record<string, Sticker>;

  editing: { channelId: string; messageId: string } | null;
}

/** What the inputs are busy with, shared with the message list. */
export const composerStore = createStore<ComposerState>(() => ({ replies: {}, stickers: {}, editing: null }));

clearOnLogout(composerStore);

export const startReply = (channelId: string, reply: PendingReply) => {
  composerStore.setState(({ replies }) => ({ replies: { ...replies, [channelId]: reply } }));
};

export const stopReply = (channelId: string) => {
  composerStore.setState(({ replies }) => ({ replies: omit(replies, channelId) }));
};

export const startEditing = (channelId: string, messageId: string) => {
  composerStore.setState({ editing: { channelId, messageId } });
};

export const stopEditing = () => composerStore.setState({ editing: null });

export const attachSticker = (listId: string, sticker: Sticker) => {
  composerStore.setState(({ stickers }) => ({ stickers: { ...stickers, [listId]: sticker } }));
};

export const removeSticker = (listId: string) => {
  composerStore.setState(({ stickers }) => ({ stickers: omit(stickers, listId) }));
};
