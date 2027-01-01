import type { ActionContext } from '@core/actions/context';
import { createMute } from '@core/actions/createMute';
import { isForum } from '@core/lib';
import { ME, Routes } from '@core/constants';
import type { ThreadMember } from '@core/types';

/** Who is in a thread, and how the user follows it. */
export const createMembershipActions = ({ rest, dispatcher, stores }: ActionContext) => {
  const getThread = (threadId: string) => stores.channels.getState().channels[threadId];

  const isPost = (threadId: string) => {
    const parent = getThread(getThread(threadId)?.parent_id ?? '');

    return parent !== undefined && isForum(parent);
  };

  /** Following a post is a button, which has to change right away. */
  const showMember = (threadId: string, member: ThreadMember | undefined) => {
    dispatcher.dispatch('THREAD_MEMBERSHIP_CHANGE', { threadId, member });
  };

  const change = async (threadId: string, next: ThreadMember | undefined, request: () => Promise<unknown>) => {
    const previous = getThread(threadId)?.member;

    if (isPost(threadId)) {
      showMember(threadId, next);
    }

    try {
      await request();
    } catch (error) {
      showMember(threadId, previous);

      throw error;
    }
  };

  const join = (threadId: string) => {
    const member: ThreadMember = {
      id: threadId,
      user_id: stores.currentUser.getState().user?.id,
      join_timestamp: new Date().toISOString(),
      flags: 0,
    };

    return change(threadId, member, () => rest.post(Routes.threads.member(threadId, ME)));
  };

  /** Discord only keeps settings for people who are in the thread. */
  const updateSettings = async (threadId: string, settings: Partial<ThreadMember>) => {
    if (!getThread(threadId)?.member) {
      await join(threadId);
    }

    const member = await rest.patch<ThreadMember | null>(Routes.threads.ownSettings(threadId), {
      body: settings,
      failWhenRateLimited: true,
    });

    if (member) {
      showMember(threadId, { ...getThread(threadId)?.member, ...member });
    }
  };

  return {
    join,
    leave: (threadId: string) => change(threadId, undefined, () => rest.delete(Routes.threads.member(threadId, ME))),

    addMember: (threadId: string, userId: string) => rest.post(Routes.threads.member(threadId, userId)),
    removeMember: (threadId: string, userId: string) => rest.delete(Routes.threads.member(threadId, userId)),

    setMuted: (threadId: string, muted: boolean, duration: number | null = null) => {
      return updateSettings(threadId, createMute(muted, duration));
    },

    /** `flag` is one of `ThreadMemberFlags`. */
    setNotificationFlag: (threadId: string, flag: number) => updateSettings(threadId, { flags: flag }),
  };
};
