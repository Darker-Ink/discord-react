import { omit } from '@core/lib';
import { createEventStore } from './createEventStore';

export interface MediaScansState {
  /** Discord's version of its check for sensitive media. Older results count as no result. */
  currentVersion: number;

  /** Messages that Discord took too long to check. They're shown until it says something else. By message id. */
  overdue: Record<string, true>;
}

/** The newest one that this client knows. */
const LATEST_VERSION = 4;

const INITIAL: MediaScansState = { currentVersion: LATEST_VERSION, overdue: {} };

export const createMediaScansStore = createEventStore<MediaScansState>({
  initialState: INITIAL,
  handlers: {
    READY: (_state, { contentScanVersion }) => ({
      currentVersion: Math.min(contentScanVersion ?? LATEST_VERSION, LATEST_VERSION),
    }),

    MEDIA_SCAN_TIMEOUT: ({ overdue }, { messageId }) => ({ overdue: { ...overdue, [messageId]: true } }),

    // There's something new in it to check.
    MESSAGE_UPDATE: (state, { id, attachments, embeds, components }) => {
      const isNew = id in state.overdue && Boolean(attachments ?? embeds ?? components);

      return isNew ? { overdue: omit(state.overdue, id) } : state;
    },

    LOGOUT: () => INITIAL,
  },
});
