import type { Viewer } from '@discord/core';
import { createContext, useContext } from 'react';
import type { ChannelAbilities } from '@/features/messages/lib/getAbilities';

/** What every message in the list needs. It's only a new object when something changed for all of them. */
export interface MessageContextValue {
  guildId: string | null;
  viewer: Viewer;

  /** Who started the post, when it's one in a forum. */
  posterId: string | null;

  channelAbilities: ChannelAbilities;

  /** The channel is shown as a page, without who wrote it. */
  isPage: boolean;

  /** Scrolls to a message in this channel. `returnId` is the message to offer to go back to. */
  jumpTo: (messageId: string, options?: { returnId?: string; isInstant?: boolean }) => void;
}

export const MessageContext = createContext<MessageContextValue | null>(null);

MessageContext.displayName = 'MessageContext';

export const useMessageContext = () => {
  const context = useContext(MessageContext);

  if (!context) {
    throw new Error('This only works inside a MessageList');
  }

  return context;
};
