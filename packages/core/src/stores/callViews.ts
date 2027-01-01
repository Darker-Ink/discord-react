import { omit } from '@core/lib';
import { isStreamKey } from '@core/voice/streamKey';
import { createEventStore } from './createEventStore';

/** How the user looks at calls. */
export interface CallViewsState {
  /** By channel id, a user or a stream key. Null is for everyone in the same size. Missing when the user didn't choose. */
  chosen: Record<string, string | null>;

  /** Calls that are on the screen. Their messages don't have to be. */
  shownIds: ReadonlySet<string>;

  isPictureInPicture: boolean;

  /** Channels where the user doesn't want to see the screen that they share. */
  hiddenOwnStreams: ReadonlySet<string>;
}

const toggle = (ids: ReadonlySet<string>, channelId: string, isIn: boolean) => {
  const others = [...ids].filter((id) => id !== channelId);

  return new Set(isIn ? [...others, channelId] : others);
};

export const createCallViewsStore = createEventStore<CallViewsState>({
  initialState: { chosen: {}, shownIds: new Set(), isPictureInPicture: false, hiddenOwnStreams: new Set() },
  handlers: {
    CALL_FOCUS_CHANGE: ({ chosen, hiddenOwnStreams }, { channelId, id }) => ({
      chosen: { ...chosen, [channelId]: id },

      // Whoever makes their own screen large wants to see it.
      hiddenOwnStreams: id !== null && isStreamKey(id) ? toggle(hiddenOwnStreams, channelId, false) : hiddenOwnStreams,
    }),

    CALL_SCREEN_CHANGE: ({ shownIds }, { channelId, isShown }) => ({
      shownIds: toggle(shownIds, channelId, isShown),
    }),

    CALL_PICTURE_IN_PICTURE_CHANGE: (_state, { isOpen }) => ({ isPictureInPicture: isOpen }),

    CALL_OWN_STREAM_HIDE: ({ hiddenOwnStreams }, { channelId, isHidden }) => ({
      hiddenOwnStreams: toggle(hiddenOwnStreams, channelId, isHidden),
    }),

    CALL_DELETE: ({ chosen }, { channel_id: id }) => ({ chosen: omit(chosen, id) }),
    CHANNEL_DELETE: ({ chosen }, { id }) => ({ chosen: omit(chosen, id) }),
    READY: () => ({ chosen: {} }),
    LOGOUT: () => ({ chosen: {}, isPictureInPicture: false }),
  },
});
