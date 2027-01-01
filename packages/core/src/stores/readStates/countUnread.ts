import { isLocalMessage, isNewer } from '@core/lib';
import type { History } from '@core/stores/messages';
import type { ReadState } from '@core/types';

type Counted = Pick<ReadState, 'unreadCount' | 'isEstimated'>;

/** Counts the loaded messages after the last read one. Undefined when they're from another part of the channel. */
export const countUnread = (
  history: History | undefined,
  lastReadId: string,
  viewerId: string,
): Counted | undefined => {
  const loaded = history ? [...history.older, ...history.messages, ...history.newer] : [];
  const messages = loaded.filter((message) => !isLocalMessage(message));

  if (!history || messages.length === 0) {
    return undefined;
  }

  const unread = messages.filter(({ id }) => isNewer(id, lastReadId));
  const hasStart = history.isStartLoaded || unread.length < messages.length;

  if (!history.isEndLoaded && (!hasStart || unread.length === 0)) {
    return undefined;
  }

  return {
    unreadCount: unread.filter(({ author }) => author.id !== viewerId).length,
    isEstimated: !hasStart || !history.isEndLoaded,
  };
};
