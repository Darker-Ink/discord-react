import { getLastReadId, isNewer, MessageFlags, type Channel, type History } from '@discord-react/core';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuild } from '@/shared/hooks/useEntities';

export interface UnreadCount {
  count: number;

  /** There are more than the ones that are loaded. */
  isEstimated: boolean;

  /** When the first one was sent. */
  since: string;
}

/** The new messages of other people. Null when everything was read. */
export const useUnreadCount = (
  channel: Channel,
  { messages, hasMoreBefore, hasMoreAfter }: History,
  viewerId: string,
): UnreadCount | null => {
  const guild = useGuild(channel.guild_id);
  const readState = useClientStore('readStates', ({ readStates }) => readStates[channel.id]);
  const lastReadId = guild ? getLastReadId(readState, guild) : readState?.lastMessageId;

  return useMemo(() => {
    if (!lastReadId) {
      return null;
    }

    const unread = messages.filter(({ id, author, sendState, flags = 0 }) => {
      const isLocal = sendState !== undefined || (flags & MessageFlags.Ephemeral) !== 0;

      return !isLocal && author.id !== viewerId && isNewer(id, lastReadId);
    });

    const startsEarlier = hasMoreBefore && isNewer(messages.at(0)?.id, lastReadId);
    const [first] = unread;

    return first ? { count: unread.length, isEstimated: startsEarlier || hasMoreAfter, since: first.timestamp } : null;
  }, [messages, hasMoreBefore, hasMoreAfter, lastReadId, viewerId]);
};
