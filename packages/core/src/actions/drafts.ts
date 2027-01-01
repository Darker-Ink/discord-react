import { SECOND } from '@core/constants';
import type { DraftKind, SavedDrafts, ThreadDraft } from '@core/types';
import type { ActionContext } from './context';

const SAVE_DELAY = SECOND / 2;

const getKey = (userId: string) => `drafts:${userId}`;

const parse = (saved: string): SavedDrafts => {
  try {
    return { drafts: {}, threads: {}, ...(JSON.parse(saved) as Partial<SavedDrafts>) };
  } catch {
    return { drafts: {}, threads: {} };
  }
};

/** What the user writes is kept on the device, so it's still there when the app opens again. */
export const createDraftActions = ({ dispatcher, stores, storage }: ActionContext) => {
  let userId: string | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const save = () => {
    const { drafts, threads } = stores.drafts.getState();

    clearTimeout(timer);
    timer = undefined;

    if (userId) {
      storage?.setItem(getKey(userId), JSON.stringify({ drafts, threads }));
    }
  };

  dispatcher.subscribe('READY', ({ user }) => {
    if (userId === user.id) {
      return;
    }

    userId = user.id;

    const saved = storage?.getItem(getKey(userId));

    if (saved) {
      dispatcher.dispatch('DRAFTS_LOADED', parse(saved));
    }
  });

  // After a password change the same user comes back.
  dispatcher.subscribe('LOGOUT', ({ reason }) => {
    clearTimeout(timer);
    timer = undefined;

    if (userId && reason === 'user') {
      storage?.removeItem(getKey(userId));
    }

    userId = undefined;
  });

  stores.drafts.subscribe(() => {
    timer ??= setTimeout(save, SAVE_DELAY);
  });

  // The last half a second of writing counts too.
  globalThis.addEventListener?.('pagehide', save);

  return {
    /** Call it for every change of the input. Without text the draft is removed. */
    save: (channelId: string, text: string, kind: DraftKind = 'message') => {
      dispatcher.dispatch('DRAFT_CHANGE', { channelId, kind, text });
    },

    clear: (channelId: string, kind: DraftKind = 'message') => {
      dispatcher.dispatch('DRAFT_CHANGE', { channelId, kind, text: '' });
    },

    /** Null when the thread is made, or when the user doesn't want it anymore. */
    saveThread: (channelId: string, change: Partial<ThreadDraft> | null) => {
      dispatcher.dispatch('THREAD_DRAFT_CHANGE', { channelId, change });
    },
  };
};
