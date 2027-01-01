import { omit, updateKey } from '@core/lib';
import { createEventStore } from './createEventStore';

/** Only a few threads are open at a time, and a list comes again when its thread is opened again. */
const MAX_THREADS = 10;

export interface ThreadMembersState {
  /** The people in a thread, by its id. Only for threads whose members were asked for. */
  threads: Record<string, { guildId: string; userIds: string[] }>;
}

const limit = (threads: ThreadMembersState['threads']) => {
  return Object.fromEntries(Object.entries(threads).slice(-MAX_THREADS));
};

const remove = (state: ThreadMembersState, threadId: string) => {
  return threadId in state.threads ? { threads: omit(state.threads, threadId) } : state;
};

export const createThreadMembersStore = createEventStore<ThreadMembersState>({
  initialState: { threads: {} },
  handlers: {
    READY: () => ({ threads: {} }),

    THREAD_MEMBER_LIST_UPDATE: ({ threads }, { guild_id: guildId, thread_id: threadId, members }) => {
      const userIds = members.flatMap(({ user_id: id }) => id ?? []);

      // Added at the end, as the newest.
      return { threads: limit({ ...omit(threads, threadId), [threadId]: { guildId, userIds } }) };
    },

    THREAD_MEMBERS_UPDATE: (state, { id, added_members: added = [], removed_member_ids: removed = [] }) => ({
      threads: updateKey(state.threads, id, ({ guildId, userIds }) => {
        const addedIds = added.flatMap(({ user_id: userId }) => userId ?? []);

        return {
          guildId,
          userIds: [...new Set([...userIds, ...addedIds])].filter((userId) => !removed.includes(userId)),
        };
      }),
    }),

    THREAD_UPDATE: (state, { id, thread_metadata: metadata }) => (metadata?.archived ? remove(state, id) : state),
    THREAD_DELETE: (state, { id }) => remove(state, id),

    LOGOUT: () => ({ threads: {} }),
  },
});
