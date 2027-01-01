import { StreamDeleteReason } from '@core/constants';
import type { StreamPayload } from '@core/events';
import { omit } from '@core/lib';
import type { StreamState } from '@core/types';
import { parseStreamKey, type StreamTarget } from '@core/voice/streamKey';
import { createEventStore } from './createEventStore';

/** A screen that the user shares or watches. That someone else shares one is in their voice state. */
export interface Stream extends StreamTarget {
  state: StreamState;

  /** Empty until it works. */
  region: string;

  viewerIds: string[];
}

export interface StreamsState {
  /** By stream key. The newest last. */
  streams: Record<string, Stream>;

  /** As many people as possible watch these already, so the user can't. */
  fullKeys: ReadonlySet<string>;
}

interface InternalState extends StreamsState {
  /** An ended stream stays while it's the large one. */
  focusedKey: string | null;
}

const EMPTY: InternalState = { streams: {}, fullKeys: new Set(), focusedKey: null };

const without = (keys: ReadonlySet<string>, isGone: (key: string) => boolean) => {
  const left = [...keys].filter((key) => !isGone(key));

  return left.length === keys.size ? keys : new Set(left);
};

const open = ({ streams }: InternalState, streamKey: string) => ({
  streams: {
    ...omit(streams, streamKey),
    [streamKey]: { ...parseStreamKey(streamKey), state: 'connecting' as const, region: '', viewerIds: [] },
  },
});

const update = (
  { streams }: InternalState,
  { stream_key: key, region, viewer_ids: viewerIds, paused }: StreamPayload,
) => ({
  streams: {
    ...streams,
    [key]: {
      ...parseStreamKey(key),
      state: paused ? ('paused' as const) : ('active' as const),
      region: region ?? '',
      viewerIds,
    },
  },
});

const setState = (state: InternalState, streamKey: string, next: StreamState) => {
  const stream = state.streams[streamKey];

  return !stream || stream.state === next
    ? state
    : { streams: { ...state.streams, [streamKey]: { ...stream, state: next } } };
};

const getEndState = (stream: Stream, reason: string | undefined, isUnavailable: boolean): StreamState => {
  if (isUnavailable) {
    return 'reconnecting';
  }

  const hasFailed = reason === StreamDeleteReason.Unauthorized || stream.state === 'failed';

  return hasFailed ? 'failed' : 'ended';
};

export const createStreamsStore = createEventStore<InternalState>({
  initialState: EMPTY,
  handlers: {
    STREAM_WATCH: (state, { streamKey }) => open(state, streamKey),
    STREAM_START: (state, { streamKey }) => open(state, streamKey),
    STREAM_CREATE: update,
    STREAM_UPDATE: update,
    STREAM_TIMEOUT: (state, { streamKey }) => setState(state, streamKey, 'failed'),
    STREAM_CLOSE: ({ streams }, { streamKey }) => ({ streams: omit(streams, streamKey) }),

    STREAM_DELETE: (state, { stream_key: key, reason, unavailable = false }) => {
      const stream = state.streams[key];
      const fullKeys = reason === StreamDeleteReason.StreamFull ? new Set([...state.fullKeys, key]) : state.fullKeys;

      if (!stream) {
        return { fullKeys };
      }

      const next = getEndState(stream, reason, unavailable);
      const isOver = next === 'ended' && state.focusedKey !== key;

      return {
        fullKeys,

        streams: isOver
          ? omit(state.streams, key)
          : { ...state.streams, [key]: { ...stream, state: next, viewerIds: [] } },
      };
    },

    RTC_CONNECTION_CHANGE: (state, { streamKey, change }) => {
      const current = state.streams[streamKey ?? '']?.state;

      if (streamKey === null || !current || current === 'ended' || current === 'failed') {
        return state;
      }

      if (change?.state === 'rtc-connected') {
        return setState(state, streamKey, 'active');
      }

      return change?.state === 'disconnected' ? setState(state, streamKey, 'reconnecting') : state;
    },

    CALL_FOCUS_CHANGE: ({ streams }, { id }) => ({
      focusedKey: id,
      streams: omit(streams, ...Object.keys(streams).filter((key) => key !== id && streams[key].state === 'ended')),
    }),

    // Someone who stopped and starts again has room again.
    VOICE_STATE_UPDATE_BATCH: (state, { voice_states: changes }) => {
      const stopped = new Set(changes.filter((change) => !change.self_stream).map(({ user_id: userId }) => userId));
      const fullKeys = without(state.fullKeys, (key) => stopped.has(parseStreamKey(key).ownerId));

      return fullKeys === state.fullKeys ? state : { fullKeys };
    },

    VOICE_CHANNEL_SELECT: (state, { channelId }) => {
      const fullKeys = without(state.fullKeys, (key) => parseStreamKey(key).channelId !== channelId);

      return channelId === null || fullKeys === state.fullKeys ? state : { fullKeys };
    },

    READY: () => EMPTY,
    LOGOUT: () => EMPTY,
  },
});
