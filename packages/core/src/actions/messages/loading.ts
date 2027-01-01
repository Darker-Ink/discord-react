import type { ActionContext } from '@core/actions/context';
import { Routes } from '@core/constants';
import type { HistoryPosition } from '@core/events';
import { compareSnowflakes, hasExpiredMedia } from '@core/lib';
import { EMPTY_HISTORY, showLoaded } from '@core/stores';
import type { Message } from '@core/types';

const DEFAULT_PAGE_SIZE = 50;

/** Discord's client asks for this many to show the first one. */
const FIRST_MESSAGES = 5;

/** These are added to what's shown, the others replace it. */
const isPage = (position: HistoryPosition) => position === 'before' || position === 'after';

const hasMore = (messages: Message[], position: HistoryPosition, limit: number, messageId = '0') => {
  const isFull = messages.length === limit;

  // How many are on each side of a message in the middle, when neither side is at its end.
  const half = Math.floor(limit / 2) - 1;

  switch (position) {
    case 'latest':
      return { hasMoreBefore: isFull, hasMoreAfter: false };

    // The other side stays as it was.
    case 'before':
      return { hasMoreBefore: isFull, hasMoreAfter: true };

    case 'after':
      return { hasMoreBefore: true, hasMoreAfter: isFull };

    // The message in the middle may be deleted.
    case 'around':
      return {
        hasMoreBefore: messages.filter(({ id }) => compareSnowflakes(id, messageId) < 0).length >= half,
        hasMoreAfter: messages.filter(({ id }) => compareSnowflakes(id, messageId) > 0).length >= half,
      };
  }
};

export const createLoadingActions = ({ rest, dispatcher, stores }: ActionContext) => {
  /** The last request of each channel. A jump doesn't wait for the page that's loading, it takes its place. */
  const requests = new Map<string, symbol>();

  /** Channels whose first message is loading. */
  const firstRequests = new Set<string>();

  const getHistory = (channelId: string) => stores.messages.getState().histories[channelId] ?? EMPTY_HISTORY;

  /** The first or last message that's shown, where the next page goes. */
  const getEdge = (channelId: string, position: HistoryPosition) => {
    const sent = getHistory(channelId).messages.filter(({ sendState }) => !sendState);

    return sent.at(position === 'before' ? 0 : -1)?.id;
  };

  const canContinue = (channelId: string, position: HistoryPosition, messageId: string | undefined) => {
    return !isPage(position) || getEdge(channelId, position) === messageId;
  };

  // What's loading was asked for before the gap, so the store waits for a new request.
  dispatcher.subscribe('READY', () => requests.clear());
  dispatcher.subscribe('LOGOUT', () => requests.clear());

  /** Without this, pictures and files of a channel that was loaded a day ago don't work. */
  const dropExpired = (channelId: string) => {
    const { messages, older, newer } = getHistory(channelId);

    if ([...older, ...messages, ...newer].some(hasExpiredMedia)) {
      requests.delete(channelId);
      dispatcher.dispatch('MESSAGES_CLEAR', { channelId });
    }
  };

  dispatcher.subscribe('CHANNEL_OPEN', ({ channelId }) => dropExpired(channelId));

  dispatcher.subscribe('WINDOW_FOCUS_CHANGE', ({ isFocused }) => {
    if (isFocused) {
      stores.views.getState().openIds.forEach(dropExpired);
    }
  });

  const request = async (channelId: string, position: HistoryPosition, limit: number, messageId?: string) => {
    const id = Symbol(channelId);
    const isCurrent = () => requests.get(channelId) === id;

    requests.set(channelId, id);
    dispatcher.dispatch('MESSAGES_LOAD_START', { channelId });

    try {
      const messages = await rest.get<Message[]>(Routes.messages.all(channelId), {
        query: { limit, ...(position !== 'latest' && { [position]: messageId }) },
      });

      if (!isCurrent()) {
        return;
      }

      if (!canContinue(channelId, position, messageId)) {
        // Something else is at that end now, so there would be a gap.
        dispatcher.dispatch('MESSAGES_SHOW_LOADED', {
          channelId,
          position,
          limit,
          messageId: getEdge(channelId, position),
        });
      } else {
        const more = hasMore(messages, position, limit, messageId);
        const isNewest = messages.at(0)?.id === stores.readStates.getState().readStates.get(channelId)?.latestId;

        dispatcher.dispatch('MESSAGES_LOADED', {
          channelId,
          messages: messages.toReversed(),
          position,
          hasMoreBefore: more.hasMoreBefore,
          hasMoreAfter: more.hasMoreAfter && !isNewest,
        });
      }
    } catch {
      if (isCurrent()) {
        dispatcher.dispatch('MESSAGES_LOAD_FAILED', { channelId });
      }
    }
  };

  return {
    /**
     * Shows a page of messages, without a request when they were loaded before. `messageId` is where to continue from,
     * or what to go to with `around`. It isn't used for the latest messages. `limit` is how many a page has, 100 at most.
     */
    load: async (
      channelId: string,
      position: HistoryPosition,
      { messageId, limit = DEFAULT_PAGE_SIZE }: { messageId?: string; limit?: number } = {},
    ) => {
      const history = getHistory(channelId);

      if (history.isLoading && isPage(position)) {
        return;
      }

      const shown = showLoaded(history, position, limit, messageId);

      if (!shown) {
        await request(channelId, position, limit, messageId);
      } else if (shown !== history || history.isLoading) {
        requests.delete(channelId);
        dispatcher.dispatch('MESSAGES_SHOW_LOADED', { channelId, position, limit, messageId });
      }
    },

    /** Takes out the messages before `firstId` and after `lastId`. They don't have to be requested to show them again. */
    trim: (channelId: string, range: { firstId?: string; lastId?: string }) => {
      dispatcher.dispatch('MESSAGES_TRIM', { channelId, ...range });
    },

    /** Call it when the user scrolls to the newest messages or away from them. New ones push out old ones there. */
    setAtBottom: (channelId: string, isAtBottom: boolean) => {
      dispatcher.dispatch('MESSAGES_SCROLL', { channelId, isAtBottom });
    },

    /** Gets what a channel starts with, for a preview of it. */
    loadFirst: async (channelId: string) => {
      if (channelId in stores.messagePreviews.getState().first || firstRequests.has(channelId)) {
        return;
      }

      firstRequests.add(channelId);

      try {
        const messages = await rest.get<Message[]>(Routes.messages.all(channelId), {
          query: { after: channelId, limit: FIRST_MESSAGES },
        });

        dispatcher.dispatch('MESSAGE_PREVIEWS_LOADED', { first: { [channelId]: messages.at(-1) ?? null } });
      } catch {
        // There's no preview then.
      } finally {
        firstRequests.delete(channelId);
      }
    },

    /** Gets one message that may not be loaded. Undefined when it was deleted. */
    fetchOne: async (channelId: string, messageId: string) => {
      const messages = await rest.get<Message[]>(Routes.messages.all(channelId), {
        query: { limit: 1, around: messageId },
      });

      return messages.find(({ id }) => id === messageId);
    },
  };
};
