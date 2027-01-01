import { omit } from '@core/lib';
import type { VideoQualityInfo } from '@core/types';
import { createEventStore } from './createEventStore';

export interface CallVideo {
  /** For a `<video>`. Null while it isn't there yet. */
  stream: MediaStream | null;

  /** Null until they say it. */
  quality: VideoQualityInfo | null;
}

export interface CallVideosState {
  /** By user, the user's own camera too. */
  cameras: Record<string, CallVideo>;

  /** By stream key. */
  screens: Record<string, CallVideo>;

  /** Whose camera the user doesn't want to see. */
  disabledUserIds: ReadonlySet<string>;
}

const NO_VIDEO: CallVideo = { stream: null, quality: null };

const EMPTY: CallVideosState = { cameras: {}, screens: {}, disabledUserIds: new Set() };

const withVideo = (videos: Record<string, CallVideo>) => {
  return Object.fromEntries(Object.entries(videos).filter(([, { stream }]) => stream !== null));
};

const change = (state: CallVideosState, streamKey: string | null, userId: string, video: Partial<CallVideo>) => {
  const name = streamKey === null ? 'cameras' : 'screens';
  const id = streamKey ?? userId;
  const next = { ...NO_VIDEO, ...state[name][id], ...video };

  return { [name]: next.stream ? { ...state[name], [id]: next } : omit(state[name], id) };
};

/** What's in the videos of a call. Streams of the browser aren't data, but a screen gets them from here like the rest. */
export const createCallVideosStore = createEventStore<CallVideosState>({
  initialState: EMPTY,
  handlers: {
    RTC_VIDEO: (state, { streamKey, userId, video }) => change(state, streamKey, userId, { stream: video }),

    RTC_VIDEO_QUALITY: (state, { streamKey, userId, quality }) => {
      const name = streamKey === null ? 'cameras' : 'screens';
      const id = streamKey ?? userId;

      return { [name]: { ...state[name], [id]: { ...NO_VIDEO, ...state[name][id], quality } } };
    },

    RTC_CONNECTION_CHANGE: (state, { streamKey, change: connection }) => {
      if (connection !== null) {
        return state;
      }

      // The user's own camera stays on while the connection is made again.
      return streamKey === null ? { cameras: withVideo(state.cameras) } : { screens: omit(state.screens, streamKey) };
    },

    CALL_VIDEO_DISABLE: ({ disabledUserIds }, { userId, isDisabled }) => {
      const others = [...disabledUserIds].filter((id) => id !== userId);

      return { disabledUserIds: new Set(isDisabled ? [...others, userId] : others) };
    },

    LOGOUT: () => EMPTY,
  },
});
