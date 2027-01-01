import { findMessage, ForumSortOrder, type Channel, type Message } from '@discord/core';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** What a post in a forum starts with. Null when it was deleted, undefined while it loads. */
export const usePostMessage = ({ id, parent_id: forumId }: Channel): Message | null | undefined => {
  const loaded = useClientStore('messages', ({ histories }) => findMessage(histories[id], id));
  const preview = useClientStore('messagePreviews', ({ first }) => first[id]);

  // The messages that are on their way can have it.
  const hasMoreBefore = useClientStore('messages', ({ histories }) => {
    return histories[id]?.isLoaded ? histories[id].hasMoreBefore : undefined;
  });

  const isMissing = !loaded && preview === undefined && hasMoreBefore === true;

  useEffect(() => {
    if (isMissing && forumId) {
      client.threads.loadPosts(forumId, [id], ForumSortOrder.LatestActivity);
    }
  }, [isMissing, forumId, id]);

  // Nothing is before the ones that are here.
  return loaded ?? (hasMoreBefore === false ? null : preview);
};
