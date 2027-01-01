import type { ActionContext } from '@core/actions/context';
import { searchIndexed } from '@core/actions/searchIndexed';
import { Opcode, Routes } from '@core/constants';
import type { RawChannel, RawMember } from '@core/gateway/normalize';
import { chunk, isThread } from '@core/lib';
import { getArchivedListKey } from '@core/threads';
import type { ForumFilter, Message, ThreadMember } from '@core/types';

const THREADS_PER_PAGE = 25;
const SEARCH_RETRIES = 2;

/** Discord's client asks for this many posts at once. */
const MAX_POSTS = 10;

/** The gateway doesn't answer for more. */
const MAX_UNREAD_COUNTS = 100;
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

interface PostData {
  owner?: RawMember | null;
  first_message?: Message | null;
  most_recent_message?: Message | null;
}

/** Discord leaves out the threads that have none. */
const keyByThread = (threads: RawChannel[], messages: (Message | null)[] | undefined) => {
  const byThread = new Map(messages?.map((message) => [message?.channel_id, message]));

  return messages && Object.fromEntries(threads.map(({ id }) => [id, byThread.get(id) ?? null]));
};

/** Gets what isn't sent by itself: closed threads, and what posts look like in a list. */
export const createLoadingActions = ({ rest, gateway, dispatcher, stores }: ActionContext) => {
  const loadingPosts = new Set<string>();

  /** The gateway answers once, and the count is kept up to date after that. */
  const countedPosts = new Set<string>();

  const getChannel = (channelId: string) => stores.channels.getState().channels[channelId];

  dispatcher.subscribe('READY', () => countedPosts.clear());

  const search = async (channelId: string, { isArchived, name, offset, tagIds = [], tagMatch }: ThreadSearch) => {
    const page = await searchIndexed<ThreadPage>({
      hasResults: ({ threads: found }) => found !== undefined,

      search: () => {
        return rest.get(Routes.threads.search(channelId), {
          retries: SEARCH_RETRIES,
          query: {
            archived: isArchived,
            name,
            tag: tagIds.length > 0 ? tagIds.join(',') : undefined,
            tag_setting: tagMatch,
            ...(name === undefined && {
              sort_by: 'last_message_time',
              sort_order: 'desc',
              limit: THREADS_PER_PAGE,
              offset: offset ?? 0,
            }),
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

    /** Gets the first and newest message of posts that are in view, and who made them. Loaded ones are skipped. */
    loadPosts: async (forumId: string, postIds: string[]) => {
      const { first } = stores.messagePreviews.getState();
      const missing = postIds.filter((id) => !(id in first) && !loadingPosts.has(id));
      const guildId = getChannel(forumId)?.guild_id ?? '';

      await Promise.all(
        chunk(missing, MAX_POSTS).map(async (ids) => {
          ids.forEach((id) => loadingPosts.add(id));

          try {
            const { threads } = await rest.post<{ threads: Record<string, PostData> }>(
              Routes.threads.postData(forumId),
              { body: { thread_ids: ids } },
            );

            const posts = Object.entries(threads);

            dispatcher.dispatch('MEMBERS_LOADED', {
              guildId,
              members: posts.flatMap(([, { owner }]) => owner ?? []),
            });

            dispatcher.dispatch('MESSAGE_PREVIEWS_LOADED', {
              first: Object.fromEntries(posts.map(([id, post]) => [id, post.first_message ?? null])),

              latest: Object.fromEntries(
                posts.flatMap(([id, { most_recent_message: latest }]) => (latest === undefined ? [] : [[id, latest]])),
              ),
            });
          } catch {
            // They're asked for again when they come into view the next time.
          } finally {
            ids.forEach((id) => loadingPosts.delete(id));
          }
        }),
      );
    },

    /** Gets how many new messages posts have, for the read states. Only for posts that the user opened before. */
    loadUnreadCounts: (forumId: string, postIds: string[]) => {
      const { readStates } = stores.readStates.getState();
      const { guild_id: guildId } = getChannel(forumId) ?? {};

      const threads = postIds.flatMap((id) => {
        const { lastReadId, latestId } = readStates.get(id) ?? {};
        const isCounted = countedPosts.has(id) || !lastReadId || lastReadId === latestId;

        return isCounted ? [] : [{ thread_id: id, ack_message_id: lastReadId }];
      });

      // It knows nothing about threads before that.
      if (!guildId || !stores.channels.getState().guildsWithAllThreads[guildId]) {
        return;
      }

      for (const part of chunk(threads, MAX_UNREAD_COUNTS)) {
        part.forEach(({ thread_id: id }) => countedPosts.add(id));
        gateway.send(Opcode.RequestForumUnreads, { guild_id: guildId, channel_id: forumId, threads: part });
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
