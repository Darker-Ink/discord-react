import { ME, Routes } from '@core/constants';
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

    const page = await rest.get<ThreadPage>(Routes.threads.search(channelId), {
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

  /** The answer is applied right away, the event can take a while. */
  const update = async (channelId: string, changes: { archived?: boolean; locked?: boolean }) => {
    const thread = await rest.patch<RawChannel>(Routes.channels.root(channelId), { body: changes });

    dispatcher.dispatch('THREAD_UPDATE', thread);
  };

  return {
    /** Finds threads of a channel and puts them in the store. */
    search: async (channelId: string, options: ThreadSearch) => {
      const { threads = [], members, has_more: hasMore } = await search(channelId, options);
      const guildId = stores.channels.getState().channels[channelId]?.guild_id ?? '';

      dispatcher.dispatch('THREAD_LIST_SYNC', { guild_id: guildId, threads, members });

      return { threadIds: threads.map(({ id }) => id), hasMore: hasMore ?? false };
    },

    setMuted: (channelId: string, muted: boolean, duration: number | null = null) => {
      return rest.patch(Routes.threads.ownSettings(channelId), { body: createMute(muted, duration) });
    },

    /** `flag` is one of `ThreadMemberFlags`. */
    setNotificationFlag: (channelId: string, flag: number) => {
      return rest.patch(Routes.threads.ownSettings(channelId), { body: { flags: flag } });
    },

    /** Closes a thread or opens it again. */
    setArchived: (channelId: string, archived: boolean) => update(channelId, { archived }),

    /** Only moderators can write in a locked thread. One that's closed has to be open for the change. */
    setLocked: async (channelId: string, locked: boolean) => {
      const isArchived = stores.channels.getState().channels[channelId]?.thread_metadata?.archived ?? false;

      if (isArchived) {
        await update(channelId, { archived: false });
      }

      await update(channelId, { locked, archived: isArchived });
    },

    join: (channelId: string) => rest.post(Routes.threads.member(channelId, ME)),
    leave: (channelId: string) => rest.delete(Routes.threads.member(channelId, ME)),
  };
};
