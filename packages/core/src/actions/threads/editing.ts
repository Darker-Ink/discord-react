import type { ActionContext } from '@core/actions/context';
import { ChannelFlags, Routes } from '@core/constants';
import type { RawChannel } from '@core/gateway/normalize';
import { isPinnedPost } from '@core/lib';

interface ThreadChanges {
  name?: string;
  archived?: boolean;
  locked?: boolean;

  /** Whether people who can't manage threads can add others to a private one. */
  invitable?: boolean;

  /** In minutes. */
  auto_archive_duration?: number;

  /** In seconds. */
  rate_limit_per_user?: number;

  applied_tags?: string[];
  flags?: number;
}

/** What people with the permission can change about a thread. */
export const createEditingActions = ({ rest, dispatcher, stores }: ActionContext) => {
  const getThread = (threadId: string) => stores.channels.getState().channels[threadId];
  const isArchived = (threadId: string) => getThread(threadId)?.thread_metadata?.archived ?? false;

  /** The answer is applied right away, the event can take a while. */
  const update = async (threadId: string, changes: ThreadChanges) => {
    const thread = await rest.patch<RawChannel>(Routes.channels.root(threadId), { body: changes });

    dispatcher.dispatch('THREAD_UPDATE', thread);

    if (thread.parent_id && changes.archived !== undefined) {
      dispatcher.dispatch('FORUM_REFRESH', { forumId: thread.parent_id });
    }
  };

  /** Most things can't change while it's closed. */
  const reopen = async (threadId: string, changes: ThreadChanges = {}) => {
    if (isArchived(threadId)) {
      await update(threadId, { archived: false, ...changes });
    }
  };

  const setPinned = async (threadId: string, isPinned: boolean) => {
    const thread = getThread(threadId);

    if (!thread) {
      return;
    }

    const flags = (thread.flags ?? 0) & ~ChannelFlags.Pinned;
    const changes = { flags: isPinned ? flags | ChannelFlags.Pinned : flags };

    dispatcher.dispatch('THREAD_UPDATE', { ...thread, ...changes });

    try {
      await rest.patch(Routes.channels.root(threadId), {
        body: { ...changes, ...(isPinned && isArchived(threadId) && { archived: false }) },
      });
    } catch (error) {
      dispatcher.dispatch('THREAD_UPDATE', { ...thread, flags: thread.flags ?? 0 });

      throw error;
    }
  };

  return {
    /** Opens a closed thread again. */
    reopen,

    /** Closes a thread or opens it again. */
    setArchived: (threadId: string, archived: boolean) => update(threadId, { archived }),

    /** Only moderators can write in a locked thread. */
    setLocked: async (threadId: string, locked: boolean) => {
      const wasArchived = isArchived(threadId);

      await reopen(threadId, locked ? {} : { locked });
      await update(threadId, { locked, archived: wasArchived });
    },

    setInvitable: (threadId: string, invitable: boolean) => update(threadId, { invitable }),
    setAutoArchiveDuration: (threadId: string, minutes: number) => update(threadId, { auto_archive_duration: minutes }),

    /** Changes the name, the slow mode or the tags. */
    edit: async (threadId: string, changes: Pick<ThreadChanges, 'name' | 'rate_limit_per_user' | 'applied_tags'>) => {
      await reopen(threadId);
      await update(threadId, changes);
    },

    /** Keeps a post at the top of its forum, in place of the one that was there. */
    pinPost: async (postId: string) => {
      const { byGuild } = stores.channels.getState();
      const { guild_id: guildId = '', parent_id: forumId } = getThread(postId) ?? {};

      const pinned = Object.values(byGuild[guildId] ?? {}).find((channel) => {
        return channel.parent_id === forumId && channel.id !== postId && isPinnedPost(channel);
      });

      if (pinned) {
        await reopen(pinned.id);
        await setPinned(pinned.id, false);
      }

      await setPinned(postId, true);
    },

    unpinPost: (postId: string) => setPinned(postId, false),
  };
};
