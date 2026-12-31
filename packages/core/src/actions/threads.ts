import type { RawChannel } from '@core/gateway/normalize';
import { wait } from '@core/lib';
import type { ThreadMember } from '@core/types';
import type { ActionContext } from './context';
import { createMute } from './createMute';

const THREADS_PER_PAGE = 25;
const MAX_SEARCHES = 3;

/** In seconds. */
const INDEXING_WAIT = 2;

export interface ThreadSearch {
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
  retry_after?: number;
}

export const createThreadActions = ({ rest, dispatcher, stores }: ActionContext) => {
  dispatcher.subscribe('THREAD_MEMBERS_UPDATE', ({ id, removed_member_ids: removedIds = [] }) => {
    if (removedIds.includes(stores.currentUser.getState().user?.id ?? '')) {
      dispatcher.dispatch('THREAD_LEAVE', { channelId: id });
    }
  });

  /** Discord answers without threads while it's still indexing them. */
  const search = async (channelId: string, options: ThreadSearch, attempt = 1): Promise<ThreadPage> => {
    const { isArchived, name, offset = 0 } = options;

    const page = await rest.get<ThreadPage>(`/channels/${channelId}/threads/search`, {
      query: { archived: isArchived, name, offset, limit: THREADS_PER_PAGE, sort_by: 'last_message_time' },
    });

    if (page.threads) {
      return page;
    }

    if (attempt === MAX_SEARCHES) {
      throw new Error('The threads are not indexed yet');
    }

    await wait((page.retry_after || INDEXING_WAIT) * 1000);

    return search(channelId, options, attempt + 1);
  };

  return {
    /** Finds threads of a channel and puts them in the store. */
    search: async (channelId: string, options: ThreadSearch) => {
      const { threads = [], members = [], has_more: hasMore } = await search(channelId, options);
      const guildId = stores.channels.getState().channels[channelId]?.guild_id ?? '';

      const joined = threads.map((thread) => ({
        ...thread,
        member: thread.member ?? members.find(({ id }) => id === thread.id),
      }));

      dispatcher.dispatch('THREAD_LIST_SYNC', { guild_id: guildId, threads: joined });

      return { threadIds: threads.map(({ id }) => id), hasMore: hasMore ?? false };
    },

    setMuted: (channelId: string, muted: boolean, duration: number | null = null) => {
      return rest.patch(`/channels/${channelId}/thread-members/@me/settings`, { body: createMute(muted, duration) });
    },

    /** `flag` is one of `ThreadMemberFlags`. */
    setNotificationFlag: (channelId: string, flag: number) => {
      return rest.patch(`/channels/${channelId}/thread-members/@me/settings`, { body: { flags: flag } });
    },

    leave: (channelId: string) => rest.delete(`/channels/${channelId}/thread-members/@me`),
  };
};
