import { ChannelType } from 'discord-api-types/v10';
import { Opcode, Routes, SECOND, VoiceFlags } from '@core/constants';
import { isEqual } from '@core/lib';
import type { OwnVoice } from '@core/stores';
import type { VoiceRegion } from '@core/types';
import { getUserSetting } from '@core/userSettings';
import { isVoiceMuted } from '@core/voice/ownMute';
import type { VoiceSession } from '@core/voice/session';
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

const PUBLIC_KEY_VERSION = 1;

interface SentVoice extends OwnVoice {
  flags: number;
}

const OUTSIDE: SentVoice = {
  guildId: null,
  channelId: null,
  selfMute: false,
  selfDeaf: false,
  selfVideo: false,
  flags: 0,
};

/** A stage has to know in advance what will be sent. */
const STAGE_TRACKS = [{ type: 'video', rid: '100', quality: 100 }];

/** Everything about voice channels. The connection for the sound follows the stores by itself, see `voice/session`. */
export const createVoiceActions = (
  { rest, gateway, dispatcher, stores, permissions }: ActionContext,
  session: VoiceSession,
) => {
  const getOwnVoice = (): SentVoice => {
    const { guildId, channelId, selfDeaf, selfVideo } = stores.ownVoice.getState();
    const allowsRecording = getUserSetting(stores.userSettings.getState().settings, 'allowClipVoiceRecording');

    return {
      guildId,
      channelId,
      selfMute: isVoiceMuted(stores, permissions),
      selfDeaf,
      selfVideo,
      flags: channelId !== null && allowsRecording ? VoiceFlags.AllowVoiceRecording : 0,
    };
  };

  const isStage = (channelId: string | null) => {
    return stores.channels.getState().channels[channelId ?? '']?.type === ChannelType.GuildStageVoice;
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
      flags: voice.flags,
      ...(voice.selfVideo && isStage(voice.channelId) && { tracks: STAGE_TRACKS }),
    });
  };

  /** Someone else changed it, so Discord already knows. */
  const acceptOwnVoice = () => {
    const voice = getOwnVoice();

    // Nothing to say from outside of a channel. It could end the call on another device, or join one again that was left
    // just before.
    if (voice.channelId === null || sent.channelId === null) {
      sent = voice;

      return;
    }

    sent = { ...sent, guildId: voice.guildId, channelId: voice.channelId };
    sendOwnVoice();
  };

  /** Settings only matter to others while the user is in a channel. */
  const sendSettings = () => {
    if (stores.ownVoice.getState().channelId !== null) {
      sendOwnVoice();
    }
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
  dispatcher.subscribe('VOICE_SETTINGS_CHANGE', sendSettings);
  dispatcher.subscribe('VOICE_CAPTURE_CHANGE', sendSettings);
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
    /** Tells Discord to put the user in the channel, or in the call of a DM without a server. `video` turns the camera on. */
    join: (guildId: string | null, channelId: string, { video = false }: { video?: boolean } = {}) => {
      dispatcher.dispatch('VOICE_CHANNEL_SELECT', { guildId, channelId, video });
    },

    leave: () => dispatcher.dispatch('VOICE_CHANNEL_SELECT', { guildId: null, channelId: null }),

    /** Whether someone keeps a public key, in base64, for more than one call. */
    isKeyPublished: async (userId: string, key: string) => {
      const { is_match: isMatch } = await rest.post<{ is_match: boolean }>(Routes.matchVoiceKey(userId), {
        body: { public_key: `data:application/octet-stream;base64,${key}`, key_version: PUBLIC_KEY_VERSION },
      });

      return isMatch;
    },

    toggleSelfMute: () => {
      const { selfMute, selfDeaf } = stores.ownVoice.getState();

      // Without a microphone the user is muted already, so this asks for it. They stay muted when they say no.
      if (session && !stores.voiceSettings.getState().isMicrophoneReady) {
        void session.engine.microphone.request().then(() => {
          if (stores.voiceSettings.getState().isMicrophoneReady) {
            dispatcher.dispatch('VOICE_SELF_UPDATE', { selfMute: false, selfDeaf: false });
          }
        });

        return;
      }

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

    /** The user doesn't want to go back into the call. */
    dismissRejoinOffer: () => dispatcher.dispatch('VOICE_REJOIN_OFFER', { offer: null }),

    /** The places that a voice channel or a call can be moved to. Some servers have more. */
    getRegions: (guildId: string | null) => {
      return rest.get<VoiceRegion[]>(guildId === null ? Routes.voiceRegions : Routes.guilds.regions(guildId));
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
