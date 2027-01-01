import { getArchivedListKey, type Channel, type ForumFilter } from '@discord/core';
import { useEffect, useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** The open and the closed posts that fit the filter, in the picked order. */
export const useForumPosts = ({ id, guild_id: guildId = '' }: Channel, filter: ForumFilter) => {
  const posts = useClientStore('channels', ({ byGuild }) => byGuild[guildId]);
  const order = useClientStore('forumPosts', ({ forums }) => forums[id]);
  const archived = useClientStore('archivedThreads', ({ lists }) => lists[getArchivedListKey(id, filter)]);
  const isLoadingActive = useClientStore('channels', ({ guildsWithAllThreads }) => !guildsWithAllThreads[guildId]);

  const hasList = archived !== undefined;

  // The open ones come from the gateway. What's older has to be asked for.
  useEffect(() => {
    if (!hasList) {
      void client.threads.loadArchived(id, filter);
    }
  }, [id, filter, hasList]);

  const lists = useMemo(
    () => ({
      activeIds: client.forums.getActivePosts(id, filter).map((post) => post.id),
      archivedIds: client.forums.getArchivedThreads(id, filter).map((post) => post.id),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the reader looks in these stores.
    [id, filter, posts, order, archived],
  );

  const hasActive = lists.activeIds.length > 0;

  useEffect(() => {
    if (!isLoadingActive && hasActive) {
      client.threads.loadUnreadCounts(id, lists.activeIds);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once for each way to look at the forum, not for each new post.
  }, [id, filter, isLoadingActive, hasActive]);

  return {
    ...lists,
    newCount: order?.newCount ?? 0,
    isLoading: isLoadingActive || !archived || archived.isLoading,

    loadMore: () => {
      if (archived && !archived.hasFailed) {
        void client.threads.loadArchived(id, filter);
      }
    },
  };
};
