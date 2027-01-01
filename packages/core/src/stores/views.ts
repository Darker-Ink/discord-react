import { createEventStore } from './createEventStore';

/** What the user is looking at. The app reports it with `client.views`. */
export interface ViewsState {
  /** The window is in front, and the user is there. */
  isFocused: boolean;

  /** Channels whose messages are on the screen, like the open one and a thread next to it. */
  openIds: string[];

  /** Open channels that the user marked as unread. They stay unread until the user leaves or reads them on purpose. */
  keptUnreadIds: string[];

  /** Open channels with something over their messages, like a call in full size. */
  coveredIds: string[];
}

const without = (ids: string[], id: string) => (ids.includes(id) ? ids.filter((other) => other !== id) : ids);

const NOTHING_OPEN: Omit<ViewsState, 'isFocused'> = { openIds: [], keptUnreadIds: [], coveredIds: [] };

export const createViewsStore = createEventStore<ViewsState>({
  initialState: { isFocused: false, ...NOTHING_OPEN },
  handlers: {
    WINDOW_FOCUS_CHANGE: (_state, { isFocused }) => ({ isFocused }),

    CHANNEL_OPEN: ({ openIds }, { channelId }) => ({ openIds: [...without(openIds, channelId), channelId] }),

    CHANNEL_CLOSE: ({ openIds, keptUnreadIds }, { channelId }) => ({
      openIds: without(openIds, channelId),
      keptUnreadIds: without(keptUnreadIds, channelId),
    }),

    CHANNEL_COVER_CHANGE: ({ coveredIds }, { channelId, isCovered }) => ({
      coveredIds: isCovered ? [...without(coveredIds, channelId), channelId] : without(coveredIds, channelId),
    }),

    MESSAGE_ACK: (state, { channel_id: channelId, manual }) => {
      const { openIds, keptUnreadIds } = state;

      return manual && openIds.includes(channelId)
        ? { keptUnreadIds: [...without(keptUnreadIds, channelId), channelId] }
        : state;
    },

    CHANNELS_READ: (state, { reads }) => {
      const kept = state.keptUnreadIds.filter((id) => !reads.some(({ channelId }) => channelId === id));

      return kept.length === state.keptUnreadIds.length ? state : { keptUnreadIds: kept };
    },

    LOGOUT: () => NOTHING_OPEN,
  },
});
