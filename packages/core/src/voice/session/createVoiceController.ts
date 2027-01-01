import { ChannelType } from 'discord-api-types/v10';
import type { ActionContext } from '@core/actions/context';
import { MINUTE, Opcode, SECOND } from '@core/constants';
import type { AppEvents } from '@core/events';
import type { VoiceInputMode } from '@core/types';
import type { VoiceBrowser } from '@core/voice/browser';
import { createRtcConnection, type RtcConnection } from '@core/voice/connection/createRtcConnection';
import { createVoiceWants } from '@core/voice/connection/createVoiceWants';
import { applyInputProfile } from '@core/voice/inputProfile';
import { createMediaConnection } from '@core/voice/media/createMediaConnection';
import { createMediaEnvironment } from './createMediaEnvironment';
import type { LocalMedia } from './createLocalMedia';
import type { VideoViewReader } from './createVideoView';

/** After this long without a connection, the user isn't put back into the channel. */
const REJOIN_TIMEOUT = 5 * MINUTE;

/** Unless they just chose it themselves. */
const SELECTION_TIMEOUT = 30 * SECOND;

/** In frames of sound. The voice server waits that long before it counts the user as silent. */
const SPEAKING_DELAYS: Record<VoiceInputMode, number> = { 'voice-activity': 5, 'push-to-talk': 0 };

interface Current {
  guildId: string | null;
  channelId: string;

  /** Someone moved the user. It counts once Discord says which server the channel is on. */
  nextChannelId: string | null;

  connection: RtcConnection;
}

type VoiceServer = AppEvents['VOICE_SERVER_UPDATE'];

type VoiceStates = AppEvents['VOICE_STATE_UPDATE_BATCH']['voice_states'];

/** Keeps the connection for the user's voice channel or call in step with what Discord says about where they are. */
export const createVoiceController = (
  context: ActionContext,
  browser: VoiceBrowser,
  localMedia: LocalMedia,
  view: VideoViewReader,
) => {
  const { dispatcher, gateway, stores, loadEncryption } = context;

  let current: Current | null = null;
  let lastConnectedAt: number | null = null;
  let lastSelectedAt = 0;

  const destroy = () => {
    if (!current) {
      return;
    }

    const { connection } = current;

    current = null;
    connection.destroy();
    localMedia.microphone.setActive(false);
    dispatcher.dispatch('RTC_CONNECTION_CHANGE', { streamKey: null, change: null });
  };

  const create = (guildId: string | null, channelId: string) => {
    const { userId, sessionId } = stores.ownVoice.getState();

    destroy();

    if (!userId || !sessionId) {
      return;
    }

    /** It changes when the user is moved, but the connection stays the same object. */
    const getChannelId = () => current?.channelId ?? channelId;

    const isStage = () => {
      return stores.channels.getState().channels[getChannelId()]?.type === ChannelType.GuildStageVoice;
    };

    const environment = createMediaEnvironment(context, browser, {
      streamKey: null,
      source: localMedia.source,
      getChannelId,
    });

    const connection = createRtcConnection({
      kind: 'voice',
      userId,
      sessionId,
      serverId: guildId ?? channelId,
      getChannelId,
      isStage,
      getSpeakingDelay: () => SPEAKING_DELAYS[applyInputProfile(stores.voiceSettings.getState().settings).inputMode],
      loadEncryption,
      connectMedia: (options) => createMediaConnection(environment, options),
      createWants: (handlers) => createVoiceWants({ ...handlers, isStage, getView: () => view.get(null) }),

      onChange: (change) => {
        if (change.state === 'rtc-connected' || change.pings?.length) {
          lastConnectedAt = Date.now();
        }

        // The voice needs a moment to be there, so it's opened before everything else is ready.
        if (change.state === 'connecting') {
          localMedia.microphone.setActive(true);
        }

        dispatcher.dispatch('RTC_CONNECTION_CHANGE', { streamKey: null, change });
      },

      onLost: () => gateway.send(Opcode.VoiceServerPing, null),

      onVideoQuality: (id, quality) => {
        dispatcher.dispatch('RTC_VIDEO_QUALITY', { streamKey: null, userId: id, quality });
      },

      onPlatform: (id, platform) => dispatcher.dispatch('RTC_PLATFORM', { userId: id, platform }),
    });

    current = { guildId, channelId, nextChannelId: null, connection };

    dispatcher.dispatch('RTC_CONNECTION_CHANGE', {
      streamKey: null,
      change: { state: 'awaiting-endpoint', guildId, channelId, userIds: [userId] },
    });
  };

  const isSamePlace = (guildId: string | null, channelId: string) => {
    return current?.guildId === guildId && (guildId !== null || current.channelId === channelId);
  };

  const follow = (guildId: string | null, channelId: string) => {
    if (current && isSamePlace(guildId, channelId)) {
      current.nextChannelId = channelId;
    } else {
      create(guildId, channelId);
    }
  };

  const handleVoiceStates = (changes: VoiceStates) => {
    const { userId, sessionId } = stores.ownVoice.getState();

    for (const { user_id: id, guild_id: guildId = null, channel_id: channelId, session_id: session } of changes) {
      if (id !== userId) {
        continue;
      }

      if (session === sessionId) {
        if (channelId !== null) {
          follow(guildId, channelId);
        } else if (current?.guildId === guildId) {
          destroy();
        }
      } else if (current && channelId !== null && current.guildId === guildId) {
        dispatcher.dispatch('VOICE_REJOIN_OFFER', { offer: { channelId: current.channelId, reason: 'other-device' } });
        destroy();
      }
    }
  };

  const handleServer = ({ guild_id: guildId = null, channel_id: channelId, endpoint, token }: VoiceServer) => {
    const own = stores.ownVoice.getState();

    // It can come before the user's own voice state.
    if (!current && own.channelId !== null && own.guildId === guildId) {
      create(guildId, own.channelId);
    }

    if (!current || current.guildId !== guildId) {
      return;
    }

    const wanted = current.nextChannelId ?? current.channelId;

    if (channelId && channelId !== wanted) {
      return;
    }

    current.channelId = wanted;
    current.nextChannelId = null;
    dispatcher.dispatch('RTC_CONNECTION_CHANGE', { streamKey: null, change: { channelId: wanted } });
    current.connection.connect(endpoint, token);
  };

  const handleReady = () => {
    const now = Date.now();
    const isTooLate = lastConnectedAt !== null && now - lastConnectedAt >= REJOIN_TIMEOUT;

    destroy();

    if (isTooLate && now - lastSelectedAt > SELECTION_TIMEOUT && stores.ownVoice.getState().channelId !== null) {
      dispatcher.dispatch('VOICE_CHANNEL_SELECT', { guildId: null, channelId: null });
    }
  };

  dispatcher.subscribe('READY', handleReady);
  dispatcher.subscribe('VOICE_STATE_UPDATE_BATCH', ({ voice_states: changes }) => handleVoiceStates(changes));
  dispatcher.subscribe('VOICE_SERVER_UPDATE', handleServer);

  dispatcher.subscribe('VOICE_CHANNEL_SELECT', ({ channelId }) => {
    lastSelectedAt = Date.now();

    if (current && channelId !== (current.nextChannelId ?? current.channelId)) {
      destroy();
    }
  });

  /** The server, channel or call is gone. */
  const leaveIfOutside = () => {
    if (stores.ownVoice.getState().channelId === null) {
      destroy();
    }
  };

  dispatcher.subscribe('GUILD_DELETE', leaveIfOutside);
  dispatcher.subscribe('CHANNEL_DELETE', leaveIfOutside);
  dispatcher.subscribe('CALL_DELETE', leaveIfOutside);

  dispatcher.subscribe('LOGOUT', () => {
    destroy();
    lastConnectedAt = null;
    lastSelectedAt = 0;
  });

  return {
    update: () => current?.connection.update(),
    play: () => current?.connection.play(),
    check: (timeout: number) => current?.connection.check(timeout),
  };
};
