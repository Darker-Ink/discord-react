import type { Anchor } from './createScrollKeeper';
import type { SavedPosition } from './savedPositions';

/** The id that discord-mana gives the row of a message. */
const getPrefix = (channelId: string) => `chat-messages-${channelId}-`;

export const getMessageElement = (document: Document, channelId: string, messageId: string) => {
  return document.getElementById(getPrefix(channelId) + messageId);
};

/** The first message in view. The lines between messages don't count. */
export const getViewedMessage = (channelId: string, anchors: Anchor[]): SavedPosition | null => {
  const prefix = getPrefix(channelId);
  const anchor = anchors.find(({ element }) => element.id.startsWith(prefix));

  return anchor ? { messageId: anchor.element.id.slice(prefix.length), offset: anchor.offset } : null;
};
