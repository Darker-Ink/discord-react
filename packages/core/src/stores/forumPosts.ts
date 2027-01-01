import type { StoreApi } from 'zustand/vanilla';
import { ForumSortOrder } from '@core/constants';
import type { AppDispatcher } from '@core/events';
import { isActiveThread, isForum, isPinnedPost, omit } from '@core/lib';
import { sortPosts } from '@core/threads/sortPosts';
import type { Channel } from '@core/types';
import type { ChannelsState } from './channels';
import { createEventStore } from './createEventStore';
import type { CurrentUserState } from './currentUser';
import type { ReadStatesState } from './readStates';
import type { ViewsState } from './views';

export interface ForumPosts {
  /** Ids of the open posts, for each way to sort them. */
  ids: Record<ForumSortOrder, string[]>;

  /** The post at the top. */
  pinnedId: string | null;

  /** Posts of others that were made since and aren't in the list yet. */
  newCount: number;
}

export interface ForumPostsState {
  /** Only for forums that are on the screen. */
  forums: Record<string, ForumPosts>;
}

interface UsedStores {
  currentUser: StoreApi<CurrentUserState>;
  channels: StoreApi<ChannelsState>;
  readStates: StoreApi<ReadStatesState>;
  views: StoreApi<ViewsState>;
}

/** Keeps the order of the posts, so that they don't jump around while someone reads them. */
export const createForumPostsStore = (
  dispatcher: AppDispatcher,
  { currentUser, channels, readStates, views }: UsedStores,
) => {
  const getChannel = (id: string | null | undefined): Channel | undefined => {
    return channels.getState().channels[id ?? ''];
  };

  const getLatestId = ({ id }: Channel) => readStates.getState().readStates.get(id)?.latestId ?? id;

  const list = (forum: Channel): ForumPosts => {
    const inGuild = Object.values(channels.getState().byGuild[forum.guild_id ?? ''] ?? {});

    // The pinned post stays at the top when it's closed.
    const posts = inGuild.filter((channel) => {
      return channel.parent_id === forum.id && (isActiveThread(channel) || isPinnedPost(channel));
    });

    const sort = (order: ForumSortOrder) => sortPosts(posts, order, getLatestId).map(({ id }) => id);

    return {
      ids: {
        [ForumSortOrder.LatestActivity]: sort(ForumSortOrder.LatestActivity),
        [ForumSortOrder.CreationDate]: sort(ForumSortOrder.CreationDate),
      },
      pinnedId: posts.find(isPinnedPost)?.id ?? null,
      newCount: 0,
    };
  };

  const refresh = (state: ForumPostsState, forumId: string | null | undefined) => {
    const forum = getChannel(forumId);

    return forum && isForum(forum) && views.getState().openIds.includes(forum.id)
      ? { forums: { ...state.forums, [forum.id]: list(forum) } }
      : state;
  };

  const refreshOpen = (state: ForumPostsState) => views.getState().openIds.reduce(refresh, state);

  const remove = (state: ForumPostsState, forumId: string, postId: string) => {
    const forum = state.forums[forumId];

    if (!forum) {
      return state;
    }

    const without = (order: ForumSortOrder) => forum.ids[order].filter((id) => id !== postId);

    const ids = {
      [ForumSortOrder.LatestActivity]: without(ForumSortOrder.LatestActivity),
      [ForumSortOrder.CreationDate]: without(ForumSortOrder.CreationDate),
    };

    return { forums: { ...state.forums, [forumId]: { ...forum, ids } } };
  };

  return createEventStore<ForumPostsState>({
    initialState: { forums: {} },
    handlers: {
      READY: refreshOpen,
      THREAD_LIST_SYNC: refreshOpen,
      GUILD_CREATE: refreshOpen,

      CHANNEL_OPEN: (state, { channelId }) => refresh(state, channelId),
      CHANNEL_CLOSE: ({ forums }, { channelId }) => ({ forums: omit(forums, channelId) }),
      FORUM_REFRESH: (state, { forumId }) => refresh(state, forumId),

      THREAD_CREATE: (state, { parent_id: forumId, owner_id: ownerId, newly_created: isNew }) => {
        const forum = state.forums[forumId ?? ''];

        if (!forum || !isNew) {
          return state;
        }

        return ownerId === currentUser.getState().user?.id
          ? refresh(state, forumId)
          : { forums: { ...state.forums, [forumId!]: { ...forum, newCount: forum.newCount + 1 } } };
      },

      // Someone pinned a post or took the pin away.
      THREAD_UPDATE: (state, { id, parent_id: forumId }) => {
        const post = getChannel(id);
        const forum = state.forums[forumId ?? ''];
        const isMoved = post && forum && isPinnedPost(post) !== (forum.pinnedId === id);

        return isMoved ? refresh(state, forumId) : state;
      },

      THREAD_DELETE: (state, { id, parent_id: forumId }) => remove(state, forumId, id),

      LOGOUT: () => ({ forums: {} }),
    },
  })(dispatcher);
};
