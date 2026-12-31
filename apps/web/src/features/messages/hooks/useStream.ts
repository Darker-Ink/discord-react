import { isNewer, type History } from '@discord-react/core';
import { formatDate, useManaContext } from 'discord-mana';
import { useMemo } from 'react';
import { buildStream } from '@/features/messages/lib/buildStream';
import { getHiddenReason } from '@/features/messages/lib/getHiddenReason';
import { useClientStore } from '@/shared/hooks/useClientStore';

interface StreamHookOptions {
  history: History;
  viewerId: string;

  /** The last message that was read when the channel was opened. */
  markerId: string | null;
}

/** Groups the messages and adds the lines between them. */
export const useStream = ({ history, viewerId, markerId }: StreamHookOptions) => {
  const { locale } = useManaContext();
  const relationships = useClientStore('relationships', (state) => state);
  const { messages, hasMoreAfter } = history;

  return useMemo(() => {
    // Ones that are being sent go under the newest message, so they wait until that's loaded.
    const shown = hasMoreAfter ? messages.filter(({ sendState }) => !sendState) : messages;

    // What the user wrote themselves isn't new to them.
    const firstUnread = markerId
      ? shown.find(({ id, author, sendState }) => !sendState && author.id !== viewerId && isNewer(id, markerId))
      : undefined;

    return buildStream(shown, {
      viewerId,
      firstUnreadId: firstUnread?.id ?? null,
      formatDay: (timestamp) => formatDate(new Date(timestamp), 'LL', locale),
      getHiddenReason: (message) => getHiddenReason(relationships, message),
    });
  }, [messages, hasMoreAfter, viewerId, markerId, relationships, locale]);
};
