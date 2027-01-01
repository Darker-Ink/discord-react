import { isNewer, type History } from '@discord/core';
import { messages as messageSettings } from '@discord/settings';
import { formatDate } from 'discord-mana';
import { useMemo } from 'react';
import { buildStream } from '@/features/messages/lib/buildStream';
import { getHiddenReason } from '@/features/messages/lib/getHiddenReason';
import { useClientStore } from '@/shared/hooks/useClientStore';

interface StreamHookOptions {
  history: History;
  viewerId: string;
  postId: string | null;
  isLinked: boolean;

  /** The line for new messages goes above this one. */
  firstUnreadId: string | null;
}

/** Groups the messages and adds the lines between them. */
export const useStream = ({ history, viewerId, postId, isLinked, firstUnreadId }: StreamHookOptions) => {
  const relationships = useClientStore('relationships', (state) => state);
  const hidesBlocked = messageSettings.use('hidesBlocked');
  const { messages, hasMoreAfter, hasMoreBefore, isLoaded } = history;
  const isComplete = isLoaded && !hasMoreBefore;

  return useMemo(() => {
    // Ones that are being sent go under the newest message, so they wait until that's loaded.
    const arrived = hasMoreAfter ? messages.filter(({ sendState }) => !sendState) : messages;
    const shown = hidesBlocked ? arrived.filter((message) => !getHiddenReason(relationships, message)) : arrived;

    // The line for new messages goes above the next one when its message is hidden.
    const firstShownUnread = firstUnreadId && shown.find(({ id }) => !isNewer(firstUnreadId, id));

    return buildStream(shown, {
      viewerId,
      postId,
      isComplete,
      isLinked,
      firstUnreadId: firstShownUnread ? firstShownUnread.id : null,
      formatDay: (timestamp) => formatDate(new Date(timestamp), 'LL'),
      getHiddenReason: (message) => getHiddenReason(relationships, message),
    });
  }, [messages, hasMoreAfter, viewerId, postId, isComplete, isLinked, firstUnreadId, relationships, hidesBlocked]);
};
