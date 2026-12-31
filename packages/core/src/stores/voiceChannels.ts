import { SECOND } from '@core/constants';
import { isEqual, omit } from '@core/lib';
import { createEventStore } from './createEventStore';

export interface VoiceChannelInfo {
  /** The text under the name. */
  status?: string | null;

  /** When the first of the people in it joined, in milliseconds. */
  startedAt?: number | null;
}

export interface VoiceChannelsState {
  /** Server id, then channel id. Only for servers that were asked for with `voice.requestChannelInfo`. */
  info: Record<string, Record<string, VoiceChannelInfo>>;
}

const toMilliseconds = (seconds: number | null | undefined) => (seconds ? seconds * SECOND : null);

const setInfo = ({ info }: VoiceChannelsState, guildId: string, channelId: string, update: VoiceChannelInfo) => {
  const channels = info[guildId] ?? {};
  const next = { ...channels[channelId], ...update };

  return {
    info: isEqual(channels[channelId], next) ? info : { ...info, [guildId]: { ...channels, [channelId]: next } },
  };
};

/** What Discord doesn't send with the channels themselves. */
export const createVoiceChannelsStore = createEventStore<VoiceChannelsState>({
  initialState: { info: {} },
  handlers: {
    CHANNEL_INFO: ({ info }, { guild_id: guildId, channels }) => ({
      info: {
        ...info,

        [guildId]: Object.fromEntries(
          channels.map(({ id, status, voice_start_time: startTime }) => [
            id,
            { status, startedAt: toMilliseconds(startTime) },
          ]),
        ),
      },
    }),

    VOICE_CHANNEL_STATUS_UPDATE: (state, { guild_id: guildId, id, status }) => {
      return setInfo(state, guildId, id, { status });
    },

    VOICE_CHANNEL_START_TIME_UPDATE: (state, { guild_id: guildId, id, voice_start_time: startTime }) => {
      return setInfo(state, guildId, id, { startedAt: toMilliseconds(startTime) });
    },

    GUILD_DELETE: ({ info }, { id }) => ({ info: omit(info, id) }),
    LOGOUT: () => ({ info: {} }),
  },
});
