import { omit } from '@core/lib';
import type { RtcConnectionInfo } from '@core/types';
import { createEventStore } from './createEventStore';

export interface RtcConnectionsState {
  /** The one of the user's voice channel or call. Null without one. */
  voice: RtcConnectionInfo | null;

  /** The ones of shared screens, the user's own and the ones they watch, by stream key. */
  streams: Record<string, RtcConnectionInfo>;

  /** The user joined this channel on another device, so this one left. */
  takenOverChannelId: string | null;
}

const NEW_CONNECTION: RtcConnectionInfo = {
  state: 'awaiting-endpoint',
  willReconnect: false,
  encryptionRequired: false,
  guildId: null,
  channelId: '',
  hostname: null,
  quality: 'unknown',
  pings: [],
  lossRate: null,
  connectedAt: null,
  encryption: null,
  userIds: [],
};

export const createRtcConnectionsStore = createEventStore<RtcConnectionsState>({
  initialState: { voice: null, streams: {}, takenOverChannelId: null },
  handlers: {
    RTC_CONNECTION_CHANGE: ({ voice, streams }, { streamKey, change }) => {
      if (streamKey === null) {
        return { voice: change && { ...NEW_CONNECTION, ...voice, ...change } };
      }

      return {
        streams: change
          ? { ...streams, [streamKey]: { ...NEW_CONNECTION, ...streams[streamKey], ...change } }
          : omit(streams, streamKey),
      };
    },

    VOICE_TAKEN_OVER: (_state, { channelId }) => ({ takenOverChannelId: channelId }),

    VOICE_CHANNEL_SELECT: (state, { channelId }) => {
      return channelId === null || state.takenOverChannelId === null ? state : { takenOverChannelId: null };
    },

    LOGOUT: () => ({ voice: null, streams: {}, takenOverChannelId: null }),
  },
});
