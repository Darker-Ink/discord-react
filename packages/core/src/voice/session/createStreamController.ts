import type { ActionContext } from '@core/actions/context';
import { Opcode } from '@core/constants';
import type { AppEvents } from '@core/events';
import type { VoiceBrowser } from '@core/voice/browser';
import { createRtcConnection, type RtcConnection } from '@core/voice/connection/createRtcConnection';
import { createStreamWants } from '@core/voice/connection/createStreamWants';
import { createMediaConnection } from '@core/voice/media/createMediaConnection';
import { createSource } from '@core/voice/media/createSource';
import { CAMERA_FORMAT } from '@core/voice/media/videoQuality';
import { parseStreamKey } from '@core/voice/streamKey';
import { createMediaEnvironment } from './createMediaEnvironment';
import type { Screen } from './createScreen';
import { startPreviewUploads } from './createStreamPreviewUploader';
import type { VideoViewReader } from './createVideoView';

interface OwnStream {
  screen: Screen;
  stopPreviews: (() => void) | null;
}

/** A stream's channel isn't a real one. Older servers don't say it, but then it's always the id before the server's. */
const getStreamChannelId = (serverId: string, channelId: string | undefined) => {
  return channelId ?? (BigInt(serverId) - 1n).toString();
};

/** The connections for shared screens, the user's own and the ones they watch. Each has one of its own. */
export const createStreamController = (context: ActionContext, browser: VoiceBrowser, view: VideoViewReader) => {
  const { dispatcher, gateway, stores, loadEncryption } = context;
  const connections = new Map<string, RtcConnection>();
  const ownStreams = new Map<string, OwnStream>();

  const disconnect = (streamKey: string) => {
    const connection = connections.get(streamKey);

    if (connection) {
      connections.delete(streamKey);
      connection.destroy();
      dispatcher.dispatch('RTC_CONNECTION_CHANGE', { streamKey, change: null });
    }
  };

  const stopOwn = (streamKey: string) => {
    const own = ownStreams.get(streamKey);

    if (own) {
      ownStreams.delete(streamKey);
      own.stopPreviews?.();
      own.screen.stop();

      dispatcher.dispatch('RTC_VIDEO', { streamKey, userId: parseStreamKey(streamKey).ownerId, video: null });
    }
  };

  const showOwn = (streamKey: string, { getVideo }: Screen) => {
    dispatcher.dispatch('RTC_VIDEO', {
      streamKey,
      userId: parseStreamKey(streamKey).ownerId,
      video: browser.createStream(getVideo()),
    });
  };

  const create = ({ stream_key: streamKey, rtc_server_id: serverId, rtc_channel_id }: AppEvents['STREAM_CREATE']) => {
    const { userId, sessionId } = stores.ownVoice.getState();
    const { guildId, channelId } = parseStreamKey(streamKey);
    const own = ownStreams.get(streamKey);

    disconnect(streamKey);

    if (!userId || !sessionId) {
      return;
    }

    const environment = createMediaEnvironment(context, browser, {
      streamKey,
      source: own?.screen.source ?? createSource(CAMERA_FORMAT).source,
      getChannelId: () => channelId,
    });

    connections.set(
      streamKey,
      createRtcConnection({
        kind: 'stream',
        userId,
        sessionId,
        serverId,
        getChannelId: () => getStreamChannelId(serverId, rtc_channel_id),
        isStage: () => false,
        getSpeakingDelay: () => 0,
        loadEncryption,
        connectMedia: (options) => createMediaConnection(environment, options),
        createWants: (handlers) => createStreamWants({ ...handlers, getView: () => view.get(streamKey) }),
        onChange: (change) => dispatcher.dispatch('RTC_CONNECTION_CHANGE', { streamKey, change }),
        onLost: () => gateway.send(Opcode.StreamPing, { stream_key: streamKey }),
        onVideoQuality: (id, quality) => dispatcher.dispatch('RTC_VIDEO_QUALITY', { streamKey, userId: id, quality }),
        onPlatform: () => undefined,
      }),
    );

    dispatcher.dispatch('RTC_CONNECTION_CHANGE', {
      streamKey,
      change: { state: 'awaiting-endpoint', guildId, channelId, userIds: [userId] },
    });

    if (own) {
      own.stopPreviews ??= startPreviewUploads(context, browser, streamKey, own.screen.getVideo);
      showOwn(streamKey, own.screen);
    }
  };

  const reset = () => {
    [...connections.keys()].forEach(disconnect);
    [...ownStreams.keys()].forEach(stopOwn);
  };

  dispatcher.subscribe('STREAM_CREATE', create);

  dispatcher.subscribe('STREAM_SERVER_UPDATE', ({ stream_key: streamKey, endpoint, token }) => {
    connections.get(streamKey)?.connect(endpoint, token);
  });

  dispatcher.subscribe('STREAM_DELETE', ({ stream_key: streamKey, unavailable }) => {
    disconnect(streamKey);

    // Another server takes over, so the screen stays.
    if (!unavailable) {
      stopOwn(streamKey);
    }
  });

  dispatcher.subscribe('STREAM_CLOSE', ({ streamKey }) => {
    disconnect(streamKey);
    stopOwn(streamKey);
  });

  dispatcher.subscribe('STREAM_TIMEOUT', ({ streamKey }) => stopOwn(streamKey));
  dispatcher.subscribe('READY', reset);
  dispatcher.subscribe('LOGOUT', reset);

  const forEach = (run: (connection: RtcConnection) => void) => connections.forEach(run);

  return {
    /** Call it before `STREAM_START`. The screen is sent once there's a connection. */
    setScreen: (streamKey: string, screen: Screen) => {
      stopOwn(streamKey);
      ownStreams.set(streamKey, { screen, stopPreviews: null });
      showOwn(streamKey, screen);
    },

    getScreen: (streamKey: string) => ownStreams.get(streamKey)?.screen ?? null,

    /** Call it after the screen shows something else. */
    refreshScreen: (streamKey: string) => {
      const own = ownStreams.get(streamKey);

      if (own) {
        showOwn(streamKey, own.screen);

        if (own.stopPreviews) {
          own.stopPreviews();
          own.stopPreviews = startPreviewUploads(context, browser, streamKey, own.screen.getVideo);
        }
      }
    },

    update: () => forEach((connection) => connection.update()),
    play: () => forEach((connection) => connection.play()),
    check: (timeout: number) => forEach((connection) => connection.check(timeout)),
  };
};
