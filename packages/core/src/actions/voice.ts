import { Opcode, Routes, SECOND } from '@core/constants';
import { isEqual } from '@core/lib';
import type { OwnVoice } from '@core/stores';
import type { ActionContext } from './context';

export interface OutgoingVoiceEffect {
  emojiName: string;

  /** Only for custom emojis. */
  emojiId?: string | null;

  /** One of `VoiceEffectAnimation`, and which one of that kind. */
  animationType: number;

  animationId: number;
}

/** Discord doesn't take more emojis than this. */
const EFFECT_LIMIT = { count: 20, time: 10 * SECOND };

const OUTSIDE: OwnVoice = { guildId: null, channelId: null, selfMute: false, selfDeaf: false, selfVideo: false };

/**
 * Everything about voice channels but the connection for the sound itself. That one can follow the `ownVoice` store and
 * the `VOICE_SERVER_UPDATE` event, which Discord answers with once the user is in a channel.
 */
export const createVoiceActions = ({ rest, gateway, dispatcher, stores }: ActionContext) => {
  const getOwnVoice = (): OwnVoice => {
    const { guildId, channelId, selfMute, selfDeaf, selfVideo } = stores.ownVoice.getState();

    // Discord counts deafened people as muted.
    return { guildId, channelId, selfMute: selfMute || selfDeaf, selfDeaf, selfVideo };
  };

  let sent = OUTSIDE;

  const sendOwnVoice = () => {
    const voice = getOwnVoice();

    if (isEqual(voice, sent)) {
      return;
    }

    sent = voice;

    gateway.send(Opcode.VoiceStateUpdate, {
      guild_id: voice.guildId,
      channel_id: voice.channelId,
      self_mute: voice.selfMute,
      self_deaf: voice.selfDeaf,
      self_video: voice.selfVideo,
      flags: 0,
    });
  };

  /** Someone else changed it, so Discord already knows. */
  const acceptOwnVoice = () => {
    const { guildId, channelId } = getOwnVoice();

    sent = { ...sent, guildId, channelId };
  };

  // Another session starts outside of a channel. One that was resumed may have missed something.
  const sendAgain = () => {
    sent = OUTSIDE;
    sendOwnVoice();
  };

  dispatcher.subscribe('READY', sendAgain);
  dispatcher.subscribe('RESUMED', sendAgain);
  dispatcher.subscribe('VOICE_CHANNEL_SELECT', sendOwnVoice);
  dispatcher.subscribe('VOICE_SELF_UPDATE', sendOwnVoice);
  dispatcher.subscribe('VOICE_STATE_UPDATE_BATCH', acceptOwnVoice);
  dispatcher.subscribe('GUILD_DELETE', acceptOwnVoice);
  dispatcher.subscribe('CHANNEL_DELETE', acceptOwnVoice);
  dispatcher.subscribe('CALL_DELETE', acceptOwnVoice);

  /** Servers whose channels were asked about in this session. */
  const requestedInfo = new Set<string>();

  dispatcher.subscribe('READY', () => requestedInfo.clear());
  dispatcher.subscribe('RESUMED', () => requestedInfo.clear());
  dispatcher.subscribe('GUILD_CREATE', ({ guild }) => requestedInfo.delete(guild.id));
  dispatcher.subscribe('GUILD_DELETE', ({ id }) => requestedInfo.delete(id));

  let effectTimes: number[] = [];

  const updateMember = (guildId: string, userId: string, body: object) => {
    return rest.patch(Routes.members.root(guildId, userId), { body });
  };

  return {
    /** Tells Discord to put the user in the channel, or in the call of a DM without a server. */
    join: (guildId: string | null, channelId: string) => {
      dispatcher.dispatch('VOICE_CHANNEL_SELECT', { guildId, channelId });
    },

    leave: () => dispatcher.dispatch('VOICE_CHANNEL_SELECT', { guildId: null, channelId: null }),

    toggleSelfMute: () => {
      const { selfMute, selfDeaf } = stores.ownVoice.getState();

      // Someone who is deafened wants to be heard and to hear again.
      dispatcher.dispatch('VOICE_SELF_UPDATE', { selfMute: !selfDeaf && !selfMute, selfDeaf: false });
    },

    toggleSelfDeaf: () => {
      dispatcher.dispatch('VOICE_SELF_UPDATE', { selfDeaf: !stores.ownVoice.getState().selfDeaf });
    },

    setSelfVideo: (selfVideo: boolean) => dispatcher.dispatch('VOICE_SELF_UPDATE', { selfVideo }),

    /** Gets the statuses and start times of a server's voice channels. Call it when their list is shown. */
    requestChannelInfo: (guildId: string) => {
      if (!requestedInfo.has(guildId)) {
        requestedInfo.add(guildId);
        gateway.send(Opcode.RequestChannelInfo, { guild_id: guildId, fields: ['status', 'voice_start_time'] });
      }
    },

    /** Null or an empty text removes it. */
    setChannelStatus: (channelId: string, status: string | null) => {
      return rest.put(Routes.channels.voiceStatus(channelId), { body: { status } });
    },

    setServerMuted: (guildId: string, userId: string, mute: boolean) => updateMember(guildId, userId, { mute }),
    setServerDeafened: (guildId: string, userId: string, deaf: boolean) => updateMember(guildId, userId, { deaf }),

    moveMember: (guildId: string, userId: string, channelId: string) => {
      return updateMember(guildId, userId, { channel_id: channelId });
    },

    disconnectMember: (guildId: string, userId: string) => updateMember(guildId, userId, { channel_id: null }),

    /** Sends an emoji to everyone in the voice channel. Returns when the next one can be sent if there were too many. */
    sendEffect: async (channelId: string, effect: OutgoingVoiceEffect): Promise<number | null> => {
      const now = Date.now();

      effectTimes = effectTimes.filter((time) => now - time < EFFECT_LIMIT.time);

      if (effectTimes.length >= EFFECT_LIMIT.count) {
        return effectTimes[0] + EFFECT_LIMIT.time;
      }

      effectTimes.push(now);

      await rest.post(Routes.channels.voiceEffects(channelId), {
        body: {
          emoji_id: effect.emojiId ?? null,
          emoji_name: effect.emojiName,
          animation_type: effect.animationType,
          animation_id: effect.animationId,
        },
      });

      return null;
    },
  };
};
