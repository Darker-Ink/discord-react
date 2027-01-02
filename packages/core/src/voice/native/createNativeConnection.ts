import { SECOND, SpeakingFlags } from '@core/constants';
import type { SinkWantsPayload, VoiceCodec } from '@core/voice/gateway/payloads';
import { createLossCounter } from '@core/voice/media/createLossCounter';
import { createQuietTracker } from '@core/voice/media/createQuietTracker';
import type { MediaConnection, MediaEnvironment, MediaOptions } from '@core/voice/media/types';
import { getCameraQuality, getScreenQuality } from '@core/voice/media/videoQuality';
import { getCodecOptions, getNativeCodecs } from './codecs';
import { createGuard } from './createGuard';
import { createNativeEncryption } from './createNativeEncryption';
import type { NativeSource, NativeSourceState } from './createNativeSource';
import { createNativeUsers } from './createNativeUsers';
import type { NativeVideos } from './createVideos';
import { readPacketCount } from './readPacketCount';
import type { NativeStream, NativeVoice } from './types';
import { applyQuality, getVideoOptions, toLayer, toNativeStream } from './videoOptions';

const PING_INTERVAL = 5 * SECOND;

/** In bits per second. */
const CALL_BITRATES = { callBitRate: 600_000, callMinBitRate: 16_000, callMaxBitRate: 10_000_000 };

/** The sound of a screen gets at least this much. */
const SCREEN_AUDIO_BITRATE = 128_000;

/** What's the same for every connection. */
const USUAL_OPTIONS = {
  ...CALL_BITRATES,
  minimumJitterBufferLevel: 0,
  postponeDecodeLevel: 100,
  attenuation: false,
  attenuationFactor: 1,
  attenuateWhileSpeakingSelf: false,
  attenuateWhileSpeakingOthers: true,
  fec: true,
  packetLossRate: 0.3,
  qos: false,
  prioritySpeakerDucking: 0.1,
  reconnectInterval: 60_000,
};

interface NativeParts {
  voice: NativeVoice;
  videos: NativeVideos;
  source: NativeSource;

  /** The window that the user shares was closed. */
  onEnd?: () => void;

  canDecodeH265: boolean;
}

/** The sound and video of one connection, through Discord's voice module. */
export const createNativeConnection = (
  { voice, videos, source, onEnd, canDecodeH265 }: NativeParts,
  environment: MediaEnvironment,
  options: MediaOptions,
): MediaConnection => {
  const { kind, userId, server, onOffer, onStateChange, onLocalStreams, onSpeaking, onStats } = options;
  const isScreen = kind === 'stream';
  const countLoss = createLossCounter();
  const { guard, isStopped, stop } = createGuard();

  let codecs: VoiceCodec[] = [];
  let demand: SinkWantsPayload = { any: 100 };
  let stream: NativeStream = toNativeStream(options.layers[0]);
  let isConnected = false;
  let hasSound = false;

  /** Everyone whose video is shown, with the module's name for it. */
  const shown = new Map<string, string>();

  const quiet = createQuietTracker(() => updateQuality());

  const getAudioBitrate = () => {
    const bitrate = environment.getAudioBitrate();

    return hasSound ? Math.max(bitrate, SCREEN_AUDIO_BITRATE) : bitrate;
  };

  const getDegradation = (isSource: boolean) => {
    const { camera, screen, source: full } = voice.degradation;

    return isScreen ? (isSource ? full : screen) : camera;
  };

  const getQuality = () => {
    const { format } = source.get();

    return {
      format,
      isScreen,

      quality: isScreen
        ? getScreenQuality(demand, stream.ssrc, format)
        : getCameraQuality(demand, stream.ssrc, { isQuiet: quiet.isQuiet(), isFull: environment.isFullQuality() }),
    };
  };

  const updateQuality = () => {
    const quality = getQuality();

    stream = applyQuality(stream, quality);

    if (isConnected) {
      connection.setTransportOptions({
        ...getVideoOptions(stream, quality),
        encodingVideoDegradationPreference: getDegradation(quality.format.isSource),
        encodingVoiceBitRate: getAudioBitrate(),
        streamParameters: [stream],
      });
    }
  };

  const reportStreams = () => {
    const isActive = stream.active === true;

    onLocalStreams({
      audioSsrc: server.ssrc,
      videoSsrc: isActive ? stream.ssrc : 0,
      rtxSsrc: isActive ? (stream.rtxSsrc ?? 0) : 0,
      layers: [toLayer(stream)],
    });
  };

  const setVideo = (id: string, video: string) => {
    const old = shown.get(id) ?? '';

    if (old === video) {
      return;
    }

    if (video) {
      shown.set(id, video);
      environment.onVideo(id, videos.open(video));
    } else {
      shown.delete(id);
      environment.onVideo(id, null);
    }

    if (old) {
      videos.close(old);
    }
  };

  const applyDesktop = (state: NativeSourceState, old: NativeSourceState | null) => {
    if (state.desktop !== (old?.desktop ?? null)) {
      connection.setDesktopSource(state.desktop);
    }

    if (state.device !== (old?.device ?? null) || (state.device && state.hasSound !== old?.hasSound)) {
      connection.setDevices(
        state.device && {
          videoInputDeviceId: state.device.cameraId,
          audioInputDeviceId: (state.hasSound && state.device.microphoneId) || '',
        },
      );
    }

    if (state.desktop && (state.desktop !== old?.desktop || state.hasSound !== old.hasSound)) {
      connection.setDesktopSound(state.hasSound ? state.desktop : null);
    }
  };

  const applySource = (state: NativeSourceState, old: NativeSourceState | null) => {
    if (state.isMuted !== old?.isMuted) {
      connection.setSelfMute(state.isMuted);
    }

    if (state.input !== old?.input) {
      connection.setTransportOptions(state.input);
    }

    const hadKey = old?.isKeyHeld ?? false;
    const hadPriorityKey = old?.isPriorityKeyHeld ?? false;

    if (state.isKeyHeld !== hadKey || state.isPriorityKeyHeld !== hadPriorityKey) {
      connection.setPTTActive(state.isKeyHeld, state.isPriorityKeyHeld, false);
    }

    if (state.format !== old?.format) {
      updateQuality();
    }

    applyDesktop(state, old);

    if (state.isVideoOn !== (old?.isVideoOn ?? false)) {
      connection.setVideoBroadcast(state.isVideoOn);
    }

    if (old && state.format !== old.format && stream.active) {
      reportStreams();
    }
  };

  const handleVideo = (id: string, ssrc: number, video: string, own: NativeStream[]) => {
    if (id === userId) {
      const [next] = own;

      stream = { ...stream, active: ssrc > 0, ...(next && { ssrc: next.ssrc, rtxSsrc: next.rtxSsrc }) };
      reportStreams();
    }

    setVideo(id, ssrc > 0 ? video : '');
  };

  const handleSpeaking = (id: string, flags: number) => {
    environment.onSpeaking(id, flags);

    if (id === userId) {
      quiet.setSpeaking(flags !== SpeakingFlags.None);
      onSpeaking(flags, server.ssrc);
    }
  };

  const handlePing = (ping: number) => {
    connection.getStats(guard((stats) => onStats({ ping, lossRate: countLoss(readPacketCount(stats)) })));
  };

  const start = async (address: { address: string; port: number }) => {
    const [available, modes] = await Promise.all([
      voice.getCodecs(),
      new Promise<string[]>((resolve) => connection.getEncryptionModes(resolve)),
    ]);

    const mode = modes.find((name) => server.modes.includes(name));

    if (isStopped()) {
      return;
    }

    if (!mode) {
      onStateChange('no-route');

      return;
    }

    isConnected = true;
    codecs = getNativeCodecs(available, { canEncodeH265: voice.canEncodeH265, canDecodeH265 });

    connection.setTransportOptions(USUAL_OPTIONS);
    connection.setPingInterval(PING_INTERVAL);
    connection.setOnSpeakingCallback(guard(handleSpeaking));
    connection.setPingCallback(guard(handlePing));
    connection.setOnVideoCallback(guard(handleVideo));
    connection.setOnDesktopSourceEnded(guard(() => onEnd?.()));

    connection.setOnSoundshare(
      guard((isOn) => {
        hasSound = isOn;
        updateQuality();
      }),
    );

    connection.setOnSoundshareEnded(
      guard(() => {
        hasSound = false;
        updateQuality();
      }),
    );

    applySource(source.get(), null);
    onOffer({ protocol: 'udp', data: { ...address, mode }, ...address, mode, codecs });
    onStateChange('connected');
    users.start();
  };

  const connection = voice.connect(
    userId,
    {
      ssrc: server.ssrc,
      address: server.ip,
      port: server.port,
      modes: server.modes,
      experiments: [],
      context: isScreen ? 'stream' : 'default',
      videoSupported: true,
      qosEnabled: false,
      streamParameters: [
        { type: 'audio', ssrc: server.ssrc, rid: '', maxBitrate: 64_000, soundshare: isScreen },
        applyQuality(stream, getQuality()),
      ],
    },
    guard((error, address) => {
      if (error || !address) {
        onStateChange('no-route');
      } else {
        void start({ address: address.address, port: address.port });
      }
    }),
  );

  const users = createNativeUsers(connection, environment.getOutput);
  const unsubscribe = source.subscribe((state, old) => isConnected && applySource(state, old));

  connection.setOnConnectionFailedCallback(guard(() => onStateChange('no-route')));

  return {
    createEncryption: voice.encryptionVersion > 0 ? (setup) => createNativeEncryption(connection, setup) : null,

    setCodecs: (_audio, video) => connection.setTransportOptions(getCodecOptions(codecs, video, isScreen)),

    setDescription: ({ mode, secret_key: secretKey }) => {
      connection.setTransportOptions({ encryptionSettings: { mode, secretKey } });
    },

    // Keys are only made with people that the module knows.
    addUser: (id) => users.set(id, 0, null),

    setUser: users.set,

    removeUser: (id) => {
      users.remove(id);
      setVideo(id, '');
    },

    setDemand: (wants) => {
      demand = wants;
      updateQuality();
    },

    update: () => {
      users.update();
      updateQuality();
    },

    // The module plays everything without asking.
    play: () => undefined,

    destroy: () => {
      stop();
      quiet.stop();
      unsubscribe();
      [...shown.keys()].forEach((id) => setVideo(id, ''));
      connection.destroy();
    },
  };
};
