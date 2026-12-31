import { createEventStore } from './createEventStore';

/** What this device tells Discord about itself. */
export interface OwnVoice {
  /** Null in a call or outside of a channel. */
  guildId: string | null;

  /** The voice channel or call that this device is in. Null when it isn't in one. */
  channelId: string | null;

  selfMute: boolean;
  selfDeaf: boolean;
  selfVideo: boolean;
}

export interface OwnVoiceState extends OwnVoice {
  /** To tell this device from the user's others. */
  userId: string | null;

  sessionId: string | null;
}

const NO_CHANNEL = { guildId: null, channelId: null, selfVideo: false };

/** Mute and deafen stay when the user leaves a channel or logs out. */
export const createOwnVoiceStore = createEventStore<OwnVoiceState>({
  initialState: { ...NO_CHANNEL, selfMute: false, selfDeaf: false, userId: null, sessionId: null },
  handlers: {
    READY: (_state, { user, sessionId }) => ({ userId: user.id, sessionId }),

    VOICE_CHANNEL_SELECT: (state, { guildId, channelId }) => {
      return channelId === null ? NO_CHANNEL : { ...state, guildId, channelId };
    },

    VOICE_SELF_UPDATE: (_state, update) => update,

    VOICE_STATE_UPDATE_BATCH: (state, { voice_states: changes }) => {
      return changes.reduce((updated, change) => {
        const guildId = change.guild_id ?? null;

        if (change.user_id !== updated.userId) {
          return updated;
        }

        // Moved or disconnected by someone, or the answer to what this device sent.
        if (change.session_id === updated.sessionId) {
          return change.channel_id === null
            ? guildId === updated.guildId
              ? { ...updated, ...NO_CHANNEL }
              : updated
            : { ...updated, guildId, channelId: change.channel_id };
        }

        // Another device of the user took over.
        return change.channel_id !== null && guildId === updated.guildId ? { ...updated, ...NO_CHANNEL } : updated;
      }, state);
    },

    GUILD_DELETE: (state, { id }) => (id === state.guildId ? NO_CHANNEL : state),
    CHANNEL_DELETE: (state, { id }) => (id === state.channelId ? NO_CHANNEL : state),
    CALL_DELETE: (state, { channel_id: id }) => (id === state.channelId ? NO_CHANNEL : state),
    LOGOUT: () => ({ ...NO_CHANNEL, userId: null, sessionId: null }),
  },
});
