import type { StoreApi } from 'zustand/vanilla';
import { ForumSortOrder, ForumTagMatch } from '@core/constants';
import { compareSnowflakes, getAutoArchiveTime, isActiveThread, isNewer, isPinnedPost, isThread } from '@core/lib';
import type { ArchivedThreadsState } from '@core/stores/archivedThreads';
import type { ChannelsState } from '@core/stores/channels';
import type { ForumPostsState } from '@core/stores/forumPosts';
import type { ReadStatesState } from '@core/stores/readStates';
import type { ViewsState } from '@core/stores/views';
import type { Channel, ForumFilter } from '@core/types';
import { isMuted, type UnreadReader } from '@core/unreads';
import { getArchivedListKey } from './getArchivedListKey';
import { matchesTags, sortPosts } from './sortPosts';

interface UsedStores {
  channels: StoreApi<ChannelsState>;
  readStates: StoreApi<ReadStatesState>;
  forumPosts: StoreApi<ForumPostsState>;
  archivedThreads: StoreApi<ArchivedThreadsState>;
  views: StoreApi<ViewsState>;
}

/** Puts the posts of a forum and the archived threads of a channel in order. */
export const createForumReader = (
  { channels, readStates, forumPosts, archivedThreads, views }: UsedStores,
  unreads: UnreadReader,
) => {
  const getChannel = (id: string | null | undefined) => channels.getState().channels[id ?? ''];
  const getReadState = (id: string) => readStates.getState().readStates.get(id);
  const getLatestId = ({ id }: Channel) => getReadState(id)?.latestId ?? id;

  const getThreads = (parentId: string) => {
    const { byGuild } = channels.getState();
    const inGuild = Object.values(byGuild[getChannel(parentId)?.guild_id ?? ''] ?? {});

    return inGuild.filter((channel) => channel.parent_id === parentId && isThread(channel));
  };

  return {
    /** How a forum looks before the user picks something else. */
    getDefaultFilter: (forum: Channel): ForumFilter => ({
      sortOrder: forum.default_sort_order ?? ForumSortOrder.LatestActivity,
      tagIds: [],
      tagMatch: (forum.default_tag_setting as ForumTagMatch | undefined) ?? ForumTagMatch.Some,
    }),

    /**
     * The open posts of a forum. Their order stays as it was when the user opened the forum, until `threads.refresh`.
     * `forumPosts` has how many were made since.
     */
    getActivePosts: (forumId: string, filter: ForumFilter): Channel[] => {
      const shownIds = forumPosts.getState().forums[forumId]?.ids[filter.sortOrder] ?? [];

      return shownIds.flatMap((id) => getChannel(id) ?? []).filter((post) => matchesTags(post, filter));
    },

    /** The closed posts of a forum or threads of a channel, as far as `threads.loadArchived` loaded them. */
    getArchivedThreads: (channelId: string, filter: ForumFilter): Channel[] => {
      const list = archivedThreads.getState().lists[getArchivedListKey(channelId, filter)];

      if (!list) {
        return [];
      }

      // Other searches can have found older ones. They would leave a gap.
      const isLoaded = (thread: Channel) => {
        return !list.hasMore || !list.oldestId || compareSnowflakes(getLatestId(thread), list.oldestId) >= 0;
      };

      const archived = getThreads(channelId).filter((thread) => {
        return !isActiveThread(thread) && !isPinnedPost(thread) && matchesTags(thread, filter) && isLoaded(thread);
      });

      return sortPosts(archived, filter.sortOrder, getLatestId);
    },

    /**
     * Whether a thread that the user joined is in the channel list. It goes when nothing happened in it for as long as
     * it takes to close it, which Discord only does later.
     */
    isRelevantThread: (thread: Channel) => {
      const readState = getReadState(thread.id);

      return (
        thread.member !== undefined &&
        isActiveThread(thread) &&
        (isPinnedPost(thread) ||
          (readState?.mentionCount ?? 0) > 0 ||
          (unreads.hasNewMessages(thread, readState) && !isMuted(thread.member)) ||
          getAutoArchiveTime(thread, readState?.latestId) > Date.now())
      );
    },

    /** How many posts of a forum the user didn't open yet, for the channel list. */
    countNewPosts: (forumId: string) => {
      const { lastReadId, lastReadIdOnOpen } = getReadState(forumId) ?? {};

      // Looking at the forum reads it, but not its posts. Those stay new until the user leaves.
      const seenId = views.getState().openIds.includes(forumId) ? lastReadIdOnOpen : lastReadId;

      return getThreads(forumId).filter(
        (post) => !post.member && unreads.isNewPost(post, getReadState(post.id), seenId),
      ).length;
    },

    /** How many posts got messages since the user last read the forum, for the channel list. */
    countUnreadPosts: (forumId: string) => {
      const seenId = getReadState(forumId)?.lastReadId;

      if (!seenId) {
        return 0;
      }

      return getThreads(forumId).filter((post) => {
        const readState = getReadState(post.id);
        const isMentioned = (readState?.mentionCount ?? 0) > 0;

        return (
          isActiveThread(post) &&
          isNewer(readState?.latestId, seenId) &&
          (isMentioned || (unreads.hasNewMessages(post, readState) && !isMuted(post.member)))
        );
      }).length;
    },

    /** Whether a post was made since the user last looked at the forum, and they didn't open it yet. False until then. */
    isNewPost: (post: Channel) => {
      const seenId = getReadState(post.parent_id ?? '')?.lastReadIdOnOpen;

      return Boolean(seenId) && unreads.isNewPost(post, getReadState(post.id), seenId);
    },
  };
};

export type ForumReader = ReturnType<typeof createForumReader>;
