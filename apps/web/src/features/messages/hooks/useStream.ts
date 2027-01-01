import type { History } from '@discord-react/core';
import { formatDate, useManaContext } from 'discord-mana';
import { useMemo } from 'react';
import { buildStream } from '@/features/messages/lib/buildStream';
import { getHiddenReason } from '@/features/messages/lib/getHiddenReason';
import { useClientStore } from '@/shared/hooks/useClientStore';

interface StreamHookOptions {
  history: History;
  viewerId: string;

  /** The line for new messages goes above this one. */
  firstUnreadId: string | null;
}

/** Groups the messages and adds the lines between them. */
export const useStream = ({ history, viewerId, firstUnreadId }: StreamHookOptions) => {
  const { locale } = useManaContext();
  const relationships = useClientStore('relationships', (state) => state);
  const { messages, hasMoreAfter } = history;

  return useMemo(() => {
    // Ones that are being sent go under the newest message, so they wait until that's loaded.
    const shown = hasMoreAfter ? messages.filter(({ sendState }) => !sendState) : messages;

    return buildStream(shown, {
      viewerId,
      firstUnreadId,
      formatDay: (timestamp) => formatDate(new Date(timestamp), 'LL', locale),
      getHiddenReason: (message) => getHiddenReason(relationships, message),
    });
  }, [messages, hasMoreAfter, viewerId, firstUnreadId, relationships, locale]);
};
