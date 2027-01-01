import { omit } from '@core/lib';
import { isStreamKey } from '@core/voice/streamKey';
import { createEventStore } from './createEventStore';

/** How the user looks at calls. */
export interface CallViewsState {
  /** By channel id, a user or a stream key. Null is for everyone in the same size. Missing when the user didn't choose. */
  chosen: Record<string, string | null>;

  isPictureInPicture: boolean;

  /** Channels where the user doesn't want to see the screen that they share. */
  hiddenOwnStreams: ReadonlySet<string>;
}

const setHidden = (hidden: ReadonlySet<string>, channelId: string, isHidden: boolean) => {
  const others = [...hidden].filter((id) => id !== channelId);

  return new Set(isHidden ? [...others, channelId] : others);
};

export const createCallViewsStore = createEventStore<CallViewsState>({
  initialState: { chosen: {}, isPictureInPicture: false, hiddenOwnStreams: new Set() },
  handlers: {
    CALL_FOCUS_CHANGE: ({ chosen, hiddenOwnStreams }, { channelId, id }) => ({
      chosen: { ...chosen, [channelId]: id },

      // Whoever makes their own screen large wants to see it.
      hiddenOwnStreams:
        id !== null && isStreamKey(id) ? setHidden(hiddenOwnStreams, channelId, false) : hiddenOwnStreams,
    }),

    CALL_PICTURE_IN_PICTURE_CHANGE: (_state, { isOpen }) => ({ isPictureInPicture: isOpen }),

    CALL_OWN_STREAM_HIDE: ({ hiddenOwnStreams }, { channelId, isHidden }) => ({
      hiddenOwnStreams: setHidden(hiddenOwnStreams, channelId, isHidden),
    }),

    CALL_DELETE: ({ chosen }, { channel_id: id }) => ({ chosen: omit(chosen, id) }),
    CHANNEL_DELETE: ({ chosen }, { id }) => ({ chosen: omit(chosen, id) }),
    READY: () => ({ chosen: {} }),
    LOGOUT: () => ({ chosen: {}, isPictureInPicture: false }),
  },
});
