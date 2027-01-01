import type { ActionContext } from '@core/actions/context';
import { LONGEST_TIMEOUT, Routes } from '@core/constants';
import type { Message, SavedMessage } from '@core/types';

const PAGE_SIZE = 25;

interface SaveOptions {
  dueAt?: Date;

  /** Where in the app. */
  source?: string;
}

interface SavedMessages {
  reminders: SavedMessage[];
  bookmark_ids: string[];
}

/** Bookmarks, and messages that the user wants to be reminded of. */
export const createSavedMessageActions = ({ rest, dispatcher, stores }: ActionContext) => {
  let timer: ReturnType<typeof setTimeout> | undefined;

  /** Ones from before don't notify, they only count as overdue. */
  let notifiedUntil = Date.now();

  const scheduleNext = () => {
    clearTimeout(timer);

    const dueTimes = Object.values(stores.savedMessages.getState().saved).flatMap(
      ({ save_data: { due_at: dueAt } }) => {
        const time = dueAt ? Date.parse(dueAt) : 0;

        return time > notifiedUntil ? [time] : [];
      },
    );

    if (dueTimes.length > 0) {
      const next = Math.min(...dueTimes);

      timer = setTimeout(onDue, Math.min(Math.max(next - Date.now(), 0), LONGEST_TIMEOUT));
    }
  };

  /** Discord doesn't send anything when it's time. */
  const onDue = () => {
    const now = Date.now();

    const due = Object.values(stores.savedMessages.getState().saved).filter(({ save_data: { due_at: dueAt } }) => {
      const time = dueAt ? Date.parse(dueAt) : 0;

      return time > notifiedUntil && time <= now;
    });

    notifiedUntil = now;
    due.forEach((savedMessage) => dispatcher.dispatch('REMINDER_DUE', savedMessage));
    scheduleNext();
  };

  dispatcher.subscribe('SAVED_MESSAGES_LOADED', scheduleNext);
  dispatcher.subscribe('SAVED_MESSAGE_CREATE', scheduleNext);
  dispatcher.subscribe('SAVED_MESSAGE_DELETE', scheduleNext);
  dispatcher.subscribe('LOGOUT', () => clearTimeout(timer));

  /** When it fails there are none, so that not every menu asks again. The next connection does. */
  const load = async () => {
    const answer = await rest
      .get<SavedMessages>(Routes.me.savedMessages, { query: { bookmark_ids: true } })
      .catch((): SavedMessages => ({ reminders: [], bookmark_ids: [] }));

    if (stores.session.getState().token) {
      dispatcher.dispatch('SAVED_MESSAGES_LOADED', answer);
    }
  };

  let loading: Promise<void> | undefined;

  return {
    /** Gets the reminders and which messages are bookmarked. It does nothing when they're still right. */
    loadSaved: async () => {
      if (stores.savedMessages.getState().isStale) {
        loading ??= load().finally(() => {
          loading = undefined;
        });

        await loading;
      }
    },

    /** Gets the next bookmarks, newest first. */
    loadBookmarks: async () => {
      const { isLoading, hasMore, before } = stores.savedMessages.getState();

      if (isLoading || !hasMore) {
        return;
      }

      dispatcher.dispatch('BOOKMARKS_CHANGE', { change: { isLoading: true, hasFailed: false } });

      try {
        const { results, has_more: isMore } = await rest.get<{ results: SavedMessage[]; has_more: boolean }>(
          Routes.me.bookmarks,
          { query: { before, limit: PAGE_SIZE } },
        );

        dispatcher.dispatch('BOOKMARKS_CHANGE', {
          loaded: results,
          change: { isLoading: false, hasMore: isMore, before: results.at(-1)?.save_data.saved_at ?? before },
        });
      } catch {
        dispatcher.dispatch('BOOKMARKS_CHANGE', { change: { isLoading: false, hasFailed: true } });
      }
    },

    /** Bookmarks a message, or reminds the user of it at `dueAt`. Saving it again changes that. */
    save: async (
      { channel_id: channelId, id }: Pick<Message, 'channel_id' | 'id'>,
      { dueAt, source }: SaveOptions = {},
    ) => {
      const saved = await rest.put<SavedMessage>(Routes.me.savedMessage(channelId, id), {
        body: { due_at: dueAt?.toISOString() ?? null, source },
      });

      dispatcher.dispatch('SAVED_MESSAGE_CREATE', saved);
    },

    unsave: async ({ channel_id: channelId, id }: Pick<Message, 'channel_id' | 'id'>) => {
      await rest.delete(Routes.me.savedMessage(channelId, id));
      dispatcher.dispatch('SAVED_MESSAGE_DELETE', { channel_id: channelId, message_id: id });
    },
  };
};
