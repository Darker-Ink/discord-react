import { SECOND, VoiceCloseCode, VoiceOpcode } from '@core/constants';
import type { RtcConnectionInfo, RtcKind, RtcState, VideoLayer, VideoQualityInfo } from '@core/types';
import { createBackoff } from '@core/lib';
import { createEncryption, type Encryption } from '@core/voice/e2ee/createEncryption';
import type { EncryptionLibrary, LoadEncryption } from '@core/voice/e2ee/types';
import { createVoiceSocket, type VoiceSocket } from '@core/voice/gateway/createVoiceSocket';
import type { VoiceMessage } from '@core/voice/gateway/message';
import type {
  ReadyPayload,
  SessionDescriptionPayload,
  SinkWantsPayload,
  SpeakingPayload,
  VideoPayload,
} from '@core/voice/gateway/payloads';
import type { ConnectionStats, ConnectMedia, LocalStreams, MediaConnection, MediaState } from '@core/voice/media/types';
import { addPing, getQuality } from './pings';
import type { VideoWants, VideoWantsHandlers } from './types';

/** What a video is sent as. Browsers only send it in one quality. */
const LAYERS: Record<RtcKind, VideoLayer> = {
  voice: { type: 'video', rid: '100', quality: 100 },
  stream: { type: 'screen', rid: '100', quality: 100 },
};

/** `quality` of the best one. */
const BEST_QUALITY = 100;

const RETRY_DELAYS = { first: SECOND, longest: 10 * SECOND };

/** For when the server didn't choose. */
const DEFAULT_CODECS = { audio: 'opus', video: 'H264' };

const STATES: Record<MediaState, RtcState> = {
  connecting: 'rtc-connecting',
  'ice-checking': 'ice-checking',
  'dtls-connecting': 'dtls-connecting',
  connected: 'rtc-connected',
  disconnected: 'rtc-disconnected',
  'no-route': 'no-route',
};

/** The encryption went wrong, not the connection. It waits on its own. */
const ENCRYPTION_CODES: ReadonlySet<number> = new Set([
  VoiceCloseCode.RepeatedInvalidMessages,
  VoiceCloseCode.DowngradeRefused,
  VoiceCloseCode.InvalidEncryptionMessage,
]);

/** Every address is for a secure socket, so its usual ports can go. */
const getSocketUrl = (endpoint: string) => `wss://${endpoint.replace(/:(80|443)$/, '')}/`;

export interface RtcConnectionHandlers {
  onChange: (change: Partial<RtcConnectionInfo>) => void;

  /** Discord should check if the user is still in the channel. */
  onLost: () => void;

  onVideoQuality: (userId: string, quality: VideoQualityInfo) => void;
  onPlatform: (userId: string, platform: number | null) => void;
}

export interface RtcConnectionOptions extends RtcConnectionHandlers {
  kind: RtcKind;
  userId: string;
  sessionId: string;

  /** The server, or the call. A stream has its own. */
  serverId: string;

  /** What the voice server knows as the channel. */
  getChannelId: () => string;

  isStage: () => boolean;
  getSpeakingDelay: () => number;
  connectMedia: ConnectMedia;
  createWants: (handlers: VideoWantsHandlers) => VideoWants;

  loadEncryption?: LoadEncryption;
}

/** A connection to a voice server, over a socket for what's said about the sound and another connection for the sound itself. */
export const createRtcConnection = ({
  kind,
  userId,
  sessionId,
  serverId,
  getChannelId,
  isStage,
  getSpeakingDelay,
  connectMedia,
  createWants,
  loadEncryption,
  onChange,
  onLost,
  onVideoQuality,
  onPlatform,
}: RtcConnectionOptions) => {
  const backoff = createBackoff(RETRY_DELAYS);
  const encryptionBackoff = createBackoff(RETRY_DELAYS);

  let library: EncryptionLibrary | null = null;

  /** Most calls refuse a client without it, but the others work. */
  const loading = loadEncryption?.()
    .then((loaded) => {
      library = loaded;
    })
    .catch(() => undefined);

  let state: RtcState = 'awaiting-endpoint';
  let token: string | null = null;
  let connectionId = crypto.randomUUID();

  let socket: VoiceSocket | null = null;
  let media: MediaConnection | null = null;
  let encryption: Encryption | null = null;

  let userIds = new Set([userId]);
  let pings: RtcConnectionInfo['pings'] = [];
  let lossRate: number | null = null;
  let connectedAt: number | null = null;

  /** From then on, turning it off has to be said too. */
  let hasSentVideo = false;

  const send = (op: number, data: unknown) => socket?.send(op, data);

  const setState = (next: RtcState, change?: Partial<RtcConnectionInfo>) => {
    state = next;
    onChange({ state, willReconnect: false, quality: 'unknown', ...change });
  };

  const setUsers = (next: Set<string>) => {
    userIds = next;
    onChange({ userIds: [...userIds] });
  };

  const sendWants = (payload: SinkWantsPayload) => {
    if (state === 'rtc-connected') {
      send(VoiceOpcode.MediaSinkWants, payload);
    }
  };

  const wants = createWants({
    onChange: sendWants,

    onUser: (id, audioSsrc, videoSsrc) => media?.setUser(id, audioSsrc, videoSsrc),
  });

  const cancelRetry = () => {
    backoff.cancel();
    encryptionBackoff.cancel();
  };

  /** Everything that a new session with the voice server starts again. */
  const endSession = () => {
    wants.stop();
    encryption?.destroy();
    encryption = null;
    media?.destroy();
    media = null;
    hasSentVideo = false;
    pings = [];
    lossRate = null;
    onChange({ pings, lossRate, encryption: null });
  };

  const reconnect = () => {
    cancelRetry();
    endSession();
    setState('connecting');
    socket?.connect();
  };

  const handleLost = (code: number) => {
    endSession();

    // Another try can't help, because this client will never have what the call needs.
    const willReconnect = code !== VoiceCloseCode.EncryptionRequired || library !== null;

    if (willReconnect) {
      const [used, other] = ENCRYPTION_CODES.has(code) ? [encryptionBackoff, backoff] : [backoff, encryptionBackoff];

      other.cancel();
      used.retry(reconnect);
    }

    setState('disconnected', { willReconnect, encryptionRequired: !willReconnect });
    onLost();
  };

  const fail = (code: number) => {
    socket?.close(code);
    handleLost(code);
  };

  const handleMediaState = (next: MediaState) => {
    const wasConnecting = state === 'rtc-connecting';

    if (next === 'connected') {
      connectedAt ??= Date.now();

      setState('rtc-connected', { connectedAt, quality: getQuality(pings, lossRate) });

      wants.start();

      return;
    }

    setState(STATES[next]);

    if (next === 'disconnected' && wasConnecting) {
      reconnect();
    } else if (next === 'no-route') {
      if (backoff.getFails() === 0) {
        send(VoiceOpcode.NoRoute, null);
      }

      encryptionBackoff.cancel();
      backoff.retry(reconnect);
    }
  };

  const handleStats = ({ ping, lossRate: loss }: ConnectionStats) => {
    pings = ping === null ? pings : addPing(pings, ping);
    lossRate = loss ?? lossRate;
    onChange({ pings, lossRate, quality: state === 'rtc-connected' ? getQuality(pings, lossRate) : 'unknown' });
  };

  const handleLocalStreams = ({ audioSsrc, videoSsrc, rtxSsrc, layers }: LocalStreams) => {
    hasSentVideo ||= videoSsrc > 0;

    if (hasSentVideo) {
      send(VoiceOpcode.Video, { audio_ssrc: audioSsrc, video_ssrc: videoSsrc, rtx_ssrc: rtxSsrc, streams: layers });
    }

    for (const layer of layers) {
      reportQuality(userId, layer);
    }
  };

  const reportQuality = (id: string, layer: VideoLayer) => {
    if (layer.quality === BEST_QUALITY) {
      onVideoQuality(id, { resolution: layer.max_resolution ?? null, frameRate: layer.max_framerate ?? null });
    }
  };

  const handleReady = ({ ssrc, streams }: ReadyPayload) => {
    const layers =
      streams.length > 0 ? streams : [{ ...LAYERS[kind], ssrc: ssrc + 1, rtx_ssrc: ssrc + 2, active: false }];

    setState('rtc-connecting');

    media = connectMedia({
      kind,
      userId,
      layers,
      encryption: library ?? undefined,

      onOffer: ({ sdp, codecs }) => {
        send(VoiceOpcode.SelectProtocol, {
          protocol: 'webrtc',
          data: sdp,
          sdp,
          codecs,
          rtc_connection_id: connectionId,
        });

        backoff.reset();
      },

      onStateChange: handleMediaState,
      onLocalStreams: handleLocalStreams,

      onSpeaking: (speaking, ownSsrc) => {
        send(VoiceOpcode.Speaking, { speaking, delay: getSpeakingDelay(), ssrc: ownSsrc });
      },

      onStats: handleStats,
    });
  };

  const handleDescription = (description: SessionDescriptionPayload) => {
    media?.setCodecs(description.audio_codec || DEFAULT_CODECS.audio, description.video_codec || DEFAULT_CODECS.video);

    if (description.sdp) {
      media?.setServerSdp(description.sdp);
    }

    if (library) {
      encryption?.destroy();

      encryption = createEncryption({
        library,
        userId,
        groupId: getChannelId(),
        isOptional: isStage,
        getUserIds: () => [...userIds],
        getCryptor: () => media?.cryptor ?? null,
        send,
        sendBinary: (op, data) => socket?.sendBinary(op, data),
        onFail: fail,
        onChange: (next) => onChange({ encryption: next }),
      });

      encryption.start(description.dave_protocol_version);
    }
  };

  const handleCodecs = ({ audio_codec: audio, video_codec: video }: Partial<SessionDescriptionPayload>) => {
    media?.setCodecs(audio || DEFAULT_CODECS.audio, video || DEFAULT_CODECS.video);
  };

  /** In a stage, the voice server doesn't say who listens. */
  const isKnown = (id: string) => id !== userId && (userIds.has(id) || isStage());

  const handleSpeaking = ({ user_id: id, ssrc, speaking }: SpeakingPayload) => {
    if (!media || !isKnown(id)) {
      return;
    }

    wants.setAudio(id, ssrc);

    // Whether they speak is measured from the sound itself. This only says which one is theirs.
    if (speaking > 0) {
      media.setUser(id, ssrc, null);
    }
  };

  const handleVideo = ({ user_id: id, audio_ssrc: audioSsrc, video_ssrc: videoSsrc, streams }: VideoPayload) => {
    if (!media || !isKnown(id)) {
      return;
    }

    const active = videoSsrc > 0;

    const layers: VideoLayer[] = streams?.length
      ? streams.map((layer) => ({ ...layer, active: active && layer.active !== false }))
      : [{ ...LAYERS[kind], ssrc: videoSsrc, rtx_ssrc: videoSsrc + 1, active }];

    wants.setVideo(id, audioSsrc, layers);

    for (const layer of streams ?? []) {
      reportQuality(id, layer);
    }
  };

  const handleConnect = ({ user_ids: ids }: { user_ids: string[] }) => {
    setUsers(new Set([...userIds, ...ids]));

    for (const id of ids) {
      encryption?.addUser(id);
    }
  };

  const handleDisconnect = ({ user_id: id }: { user_id: string }) => {
    media?.removeUser(id);
    wants.removeUser(id);
    setUsers(new Set([...userIds].filter((other) => other !== id)));
  };

  const handleMessage = (message: VoiceMessage) => {
    switch (message.op) {
      case VoiceOpcode.Ready:
        handleReady(message.d as ReadyPayload);

        break;

      case VoiceOpcode.SessionDescription:
        handleDescription(message.d as SessionDescriptionPayload);

        break;

      case VoiceOpcode.SessionUpdate:
        handleCodecs(message.d as SessionDescriptionPayload);

        break;

      case VoiceOpcode.Speaking:
        handleSpeaking(message.d as SpeakingPayload);

        break;

      case VoiceOpcode.Video:
        handleVideo(message.d as VideoPayload);

        break;

      case VoiceOpcode.ClientsConnect:
        handleConnect(message.d as { user_ids: string[] });

        break;

      case VoiceOpcode.ClientDisconnect:
        handleDisconnect(message.d as { user_id: string });

        break;

      case VoiceOpcode.ClientPlatform: {
        const { user_id: id, platform } = message.d as { user_id: string; platform: number | null };

        onPlatform(id, platform);

        break;
      }

      case VoiceOpcode.MediaSinkWants:
        media?.setDemand(message.d as SinkWantsPayload);

        break;

      default:
        encryption?.handleMessage(message);
    }
  };

  const identify = () => {
    setUsers(new Set([userId]));
    setState('authenticating');

    socket?.identify({
      server_id: serverId,
      channel_id: getChannelId(),
      user_id: userId,
      session_id: sessionId,
      token: token ?? '',
      max_dave_protocol_version: library?.maxVersion ?? 0,
      video: true,
      streams: [LAYERS[kind]],
    });
  };

  return {
    /** Starts over with a server. Without an endpoint, it waits for the next call. */
    connect: (endpoint: string | null, nextToken: string) => {
      cancelRetry();
      socket?.close();
      socket = null;
      endSession();
      token = nextToken;
      connectionId = crypto.randomUUID();
      onChange({ hostname: endpoint?.replace(/:\d+$/, '') ?? null });

      if (endpoint === null) {
        setState('awaiting-endpoint');

        return;
      }

      const next = createVoiceSocket({
        url: getSocketUrl(endpoint),
        onConnect: identify,
        onMessage: handleMessage,
        onLost: handleLost,
      });

      socket = next;
      setState('connecting');

      // The voice server has to know first what this client can do.
      void Promise.resolve(loading).then(() => {
        if (socket === next) {
          next.connect();
        }
      });
    },

    /** Call it when volumes, devices, the quality or what's shown changed. */
    update: () => {
      media?.update();
      wants.update();
    },

    /** The browser allows sound now. */
    play: () => media?.play(),

    /** Call it when the computer went online or offline. */
    check: (timeout: number) => socket?.check(timeout),

    /** Nothing is reported after it. */
    destroy: () => {
      cancelRetry();
      socket?.close();
      socket = null;
      endSession();
    },
  };
};

export type RtcConnection = ReturnType<typeof createRtcConnection>;
