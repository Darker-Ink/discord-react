import { ME, Routes } from '@core/constants';
import type { RawChannel } from '@core/gateway/normalize';
import type { ThreadMember } from '@core/types';
import type { ActionContext } from './context';
import { createMute } from './createMute';
import { searchIndexed } from './searchIndexed';

const THREADS_PER_PAGE = 25;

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
}

export const createThreadActions = ({ rest, dispatcher, stores }: ActionContext) => {
  const search = (channelId: string, { isArchived, name, offset = 0 }: ThreadSearch) => {
    return searchIndexed<ThreadPage>({
      hasResults: ({ threads }) => threads !== undefined,

      search: () => {
        return rest.get(Routes.threads.search(channelId), {
          query: { archived: isArchived, name, offset, limit: THREADS_PER_PAGE, sort_by: 'last_message_time' },
        });
      },
    });
  };

  /** The answer is applied right away, the event can take a while. */
  const update = async (channelId: string, changes: { archived?: boolean; locked?: boolean }) => {
    const thread = await rest.patch<RawChannel>(Routes.channels.root(channelId), { body: changes });

    dispatcher.dispatch('THREAD_UPDATE', thread);
  };

  const join = (channelId: string) => rest.post(Routes.threads.member(channelId, ME));

  return {
    /** Opens a closed thread again and joins it, which is needed before some things can be saved for it. */
    open: async (channelId: string) => {
      const thread = stores.channels.getState().channels[channelId];

      if (thread?.thread_metadata?.archived) {
        await update(channelId, { archived: false });
      }

      if (thread && !thread.member) {
        await join(channelId);
      }
    },

    /** Finds threads of a channel and puts them in the store. */
    search: async (channelId: string, options: ThreadSearch) => {
      const { threads = [], members, has_more: hasMore } = await search(channelId, options);
      const guildId = stores.channels.getState().channels[channelId]?.guild_id ?? '';

      dispatcher.dispatch('THREADS_LOADED', { guildId, threads, members });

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

    join,
    leave: (channelId: string) => rest.delete(Routes.threads.member(channelId, ME)),
  };
};
