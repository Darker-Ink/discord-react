import { SpeakingFlags } from '@core/constants';
import { omit } from '@core/lib';
import type { RtcKind } from '@core/types';
import { createEventStore } from './createEventStore';

export interface Speaker {
  /** From `SpeakingFlags`. */
  flags: number;

  /** In milliseconds. */
  since: number;
}

/** Who can be heard now, by user. Someone who shares their screen can be in both. */
export type SpeakingState = Record<RtcKind, Record<string, Speaker>>;

/** For the ring around an avatar. */
export const isSpeaking = (state: SpeakingState, userId: string, kind: RtcKind = 'voice') => {
  return Boolean((state[kind][userId]?.flags ?? 0) & SpeakingFlags.Voice);
};

export const createSpeakingStore = createEventStore<SpeakingState>({
  initialState: { voice: {}, stream: {} },
  handlers: {
    RTC_SPEAKING: (state, { kind, userId, flags }) => {
      const speakers = state[kind];

      if ((speakers[userId]?.flags ?? 0) === flags) {
        return state;
      }

      return {
        [kind]: flags === 0 ? omit(speakers, userId) : { ...speakers, [userId]: { flags, since: Date.now() } },
      };
    },

    // Nobody says that they went silent once the call is over.
    RTC_CONNECTION_CHANGE: (state, { streamKey, change }) => {
      return streamKey === null && change === null ? { voice: {} } : state;
    },

    LOGOUT: () => ({ voice: {}, stream: {} }),
  },
});
