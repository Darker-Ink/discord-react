import { isLocalMessage, isNewer, isThread, type Channel, type History } from '@discord-react/core';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** What's new in a channel for the line above the new messages and the bar at the top. */
export const useUnread = (channel: Channel, { messages }: History, viewerId: string) => {
  const readState = useClientStore('readStates', ({ readStates }) => readStates.get(channel.id));

  // Nothing is new in threads that the user isn't in, and in conversations that they haven't accepted.
  const isFollowed = isThread(channel) ? channel.member !== undefined : !channel.is_message_request && !channel.is_spam;
  const { markerId = null, lastReadId = null, unreadCount = 0, isEstimated = false } = (isFollowed && readState) || {};

  return useMemo(() => {
    // What the user wrote themselves isn't new to them.
    const findFirstAfter = (messageId: string) => {
      return messages.find((message) => {
        return !isLocalMessage(message) && message.author.id !== viewerId && isNewer(message.id, messageId);
      });
    };

    const first = markerId === null ? undefined : findFirstAfter(markerId);
    const firstInBar = unreadCount > 0 ? findFirstAfter(lastReadId ?? markerId ?? '0') : undefined;

    return {
      /** The last message before the line. */
      markerId,

      firstUnreadId: first?.id ?? null,
      bar: firstInBar ? { count: unreadCount, since: firstInBar.timestamp, estimated: isEstimated } : null,
    };
  }, [messages, viewerId, markerId, lastReadId, unreadCount, isEstimated]);
};
