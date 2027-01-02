import type { ActionContext } from '@core/actions/context';
import { searchIndexed } from '@core/actions/searchIndexed';
import { Opcode, Routes } from '@core/constants';
import type { RawChannel } from '@core/gateway/normalize';
import { chunk, isThread } from '@core/lib';
import { getArchivedListKey } from '@core/threads';
import type { ForumFilter, Message, ThreadMember } from '@core/types';
import { createPostLoader } from './createPostLoader';

const THREADS_PER_PAGE = 25;
const SEARCH_RETRIES = 2;

/** Discord's client asks for this many. */
const MAX_UNREAD_COUNTS = 180;
const MAX_LAST_MESSAGES = 50;

export interface ThreadSearch extends Partial<Pick<ForumFilter, 'tagIds' | 'tagMatch'>> {
  /** Without it, it finds both. */
  isArchived?: boolean;

  name?: string;

  /** How many to skip. */
  offset?: number;
}

interface ThreadPage {
  threads?: RawChannel[];
  members?: ThreadMember[];
  has_more?: boolean;

  /** Forums only. */
  first_messages?: Message[];

  most_recent_messages?: (Message | null)[];
}

/** Discord leaves out the threads that have none. */
const keyByThread = (threads: RawChannel[], messages: (Message | null)[] | undefined) => {
  const byThread = new Map(messages?.map((message) => [message?.channel_id, message]));

  return messages && Object.fromEntries(threads.map(({ id }) => [id, byThread.get(id) ?? null]));
};

/** Gets what isn't sent by itself: closed threads, and what posts look like in a list. */
export const createLoadingActions = (context: ActionContext) => {
  const { rest, gateway, dispatcher, stores } = context;

  /** The gateway answers once, and the count is kept up to date after that. */
  const countedPosts = new Set<string>();

  const getChannel = (channelId: string) => stores.channels.getState().channels[channelId];

  dispatcher.subscribe('READY', () => countedPosts.clear());

  /** Asked for before. Ones that don't exist aren't in the answer. */
  const requestedThreads = new Set<string>();

  dispatcher.subscribe('READY', () => requestedThreads.clear());

  /** Gets threads by their id. Ones that were asked for before are left out. */
  const loadMissing = async (threadIds: string[]) => {
    const missing = threadIds.filter((id) => !getChannel(id) && !requestedThreads.has(id));

    if (missing.length === 0) {
      return;
    }

    missing.forEach((id) => requestedThreads.add(id));

    try {
      const { items } = await rest.post<{ items: RawChannel[] }>(Routes.threads.bulk, {
        body: { thread_ids: missing },
      });

      items.forEach((thread) => dispatcher.dispatch('THREAD_UPDATE', thread));
    } catch {
      missing.forEach((id) => requestedThreads.delete(id));
    }
  };

  const search = async (channelId: string, { isArchived, name, offset, tagIds = [], tagMatch }: ThreadSearch) => {
    const page = await searchIndexed<ThreadPage>({
      hasResults: ({ threads: found }) => found !== undefined,

      search: () => {
        return rest.get(Routes.threads.search(channelId), {
          retries: SEARCH_RETRIES,
          query: {
            archived: isArchived,
            name,
            ...(name === undefined && {
              sort_by: 'last_message_time',
              sort_order: 'desc',
              limit: THREADS_PER_PAGE,
            }),
            tag: tagIds.length > 0 ? tagIds.join(',') : undefined,
            tag_setting: tagMatch,
            ...(name === undefined && { offset: offset ?? 0 }),
          },
        });
      },
    });

    const { threads = [], members, has_more: hasMore = false } = page;

    dispatcher.dispatch('THREADS_LOADED', { guildId: getChannel(channelId)?.guild_id ?? '', threads, members });

    dispatcher.dispatch('MESSAGE_PREVIEWS_LOADED', {
      first: keyByThread(threads, page.first_messages),
      latest: keyByThread(threads, page.most_recent_messages),
    });

    return { threads, hasMore };
  };

  return {
    loadMissing,

    /** Finds threads of a channel and puts them in the store. With a name, it's the ones that fit best. */
    search: async (channelId: string, options: ThreadSearch) => {
      const { threads, hasMore } = await search(channelId, options);

      return { threadIds: threads.map(({ id }) => id), hasMore };
    },

    /** Loads the next closed threads for `forums.getArchivedThreads`. */
    loadArchived: async (channelId: string, filter: ForumFilter) => {
      const key = getArchivedListKey(channelId, filter);
      const list = stores.archivedThreads.getState().lists[key];

      if (list?.isLoading || list?.hasMore === false) {
        return;
      }

      const change = (changes: Partial<NonNullable<typeof list>>) => {
        dispatcher.dispatch('ARCHIVED_THREADS_CHANGE', { key, channelId, change: changes });
      };

      const offset = list?.offset ?? 0;

      change({ isLoading: true, hasFailed: false });

      try {
        const { threads, hasMore } = await search(channelId, { ...filter, isArchived: true, offset });
        const last = threads.at(-1);

        change({
          isLoading: false,
          hasMore,
          offset: offset + THREADS_PER_PAGE,
          ...(last && { oldestId: last.last_message_id ?? last.id }),
        });
      } catch {
        change({ isLoading: false, hasFailed: true });
      }
    },

    /** Puts the posts of an open forum in order again, with the ones that were made since. */
    refresh: (forumId: string) => dispatcher.dispatch('FORUM_REFRESH', { forumId }),

    loadPosts: createPostLoader(context),

    /**
     * Gets how many new messages the posts of a forum have, for the read states. Give it the whole list, in the order
     * that it's shown in. Only the ones that the user opened before are asked for, once.
     */
    loadUnreadCounts: (forumId: string, postIds: string[]) => {
      const { readStates } = stores.readStates.getState();
      const { guild_id: guildId } = getChannel(forumId) ?? {};

      // It knows nothing about threads before that.
      if (!guildId || !stores.channels.getState().guildsWithAllThreads[guildId]) {
        return;
      }

      const threads = postIds
        .flatMap((id) => {
          const { lastReadId, latestId } = readStates.get(id) ?? {};
          const isCounted = countedPosts.has(id) || !lastReadId || lastReadId === latestId;

          return isCounted ? [] : [{ thread_id: id, ack_message_id: lastReadId }];
        })
        .slice(0, MAX_UNREAD_COUNTS);

      if (threads.length > 0) {
        threads.forEach(({ thread_id: id }) => countedPosts.add(id));
        gateway.send(Opcode.RequestForumUnreads, { guild_id: guildId, channel_id: forumId, threads });
      }
    },

    /** Gets the newest message of channels or threads in one server, for `messagePreviews`. Known ones are skipped. */
    loadLatestMessages: (guildId: string, channelIds: string[]) => {
      const { latest } = stores.messagePreviews.getState();

      const missing = channelIds.filter((id) => {
        const channel = getChannel(id);

        return channel && !(id in latest) && (!isThread(channel) || !channel.thread_metadata?.archived);
      });

      for (const ids of chunk(missing, MAX_LAST_MESSAGES)) {
        gateway.send(Opcode.RequestLastMessages, { guild_id: guildId, channel_ids: ids });
      }
    },
  };
};
