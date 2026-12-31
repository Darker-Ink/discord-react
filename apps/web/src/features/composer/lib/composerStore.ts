import { omit } from '@discord-react/core';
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

  editing: { channelId: string; messageId: string } | null;
}

/** What the inputs are busy with, shared with the message list. */
export const composerStore = createStore<ComposerState>(() => ({ replies: {}, editing: null }));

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
