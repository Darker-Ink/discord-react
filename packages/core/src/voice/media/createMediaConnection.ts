import { SECOND, SpeakingFlags } from '@core/constants';
import type { VideoLayer } from '@core/types';
import type { VoiceBrowser } from '@core/voice/browser';
import type { SinkWantsPayload } from '@core/voice/gateway/payloads';
import { createNegotiator } from './createNegotiator';
import { createOutputs, type OutputSettings } from './createOutputs';
import type { LocalSource, LocalStreams, MediaConnection, MediaOptions, MediaState } from './types';
import { getCameraQuality, getScreenQuality } from './videoQuality';

const PING_INTERVAL = 5 * SECOND;

/** After this long without a word, others get fewer pictures of the user's camera. */
const QUIET_AFTER = 15 * SECOND;

export interface MediaEnvironment {
  browser: VoiceBrowser;
  source: LocalSource;

  /** In bits per second. */
  getAudioBitrate: () => number;

  /** The channel always wants the best video. */
  isFullQuality: () => boolean;

  getOutput: (userId: string) => OutputSettings;
  getOutputDevice: () => string | null;

  /** Someone else, or the user. */
  onSpeaking: (userId: string, flags: number) => void;

  onVideo: (userId: string, video: MediaStream | null) => void;

  /** Sound only works after a click. Call `allowSound` in one. */
  onBlocked: () => void;
}

const PEER_STATES: Record<Exclude<RTCPeerConnectionState, 'connecting'>, MediaState> = {
  new: 'connecting',
  connected: 'connected',
  disconnected: 'disconnected',
  closed: 'disconnected',
  failed: 'no-route',
};

const getState = ({ connectionState, iceConnectionState }: RTCPeerConnection): MediaState => {
  if (connectionState === 'connecting') {
    return iceConnectionState === 'connected' ? 'dtls-connecting' : 'ice-checking';
  }

  return PEER_STATES[connectionState];
};

const readPing = (stats: RTCStatsReport) => {
  let ping: number | null = null;

  stats.forEach((entry: RTCStats) => {
    const { state, currentRoundTripTime } = entry as RTCIceCandidatePairStats;

    if (entry.type === 'candidate-pair' && state === 'succeeded' && currentRoundTripTime !== undefined) {
      ping = currentRoundTripTime * SECOND;
    }
  });

  return ping;
};

/** The sound and video of one connection, through the browser's WebRTC. */
export const createMediaConnection = (
  {
    browser,
    source,
    getAudioBitrate,
    isFullQuality,
    getOutput,
    getOutputDevice,
    onSpeaking: onUserSpeaking,
    onVideo,
    onBlocked,
  }: MediaEnvironment,
  { kind, userId, layers, encryption, onOffer, onStateChange, onLocalStreams, onSpeaking, onPing }: MediaOptions,
): MediaConnection => {
  const cryptor = encryption?.createCryptor({ userId }) ?? null;
  const peer = browser.createPeer({ bundlePolicy: 'max-bundle', ...(cryptor && { encodedInsertableStreams: true }) });

  const outputs = createOutputs({
    browser,
    getSettings: getOutput,
    getDevice: getOutputDevice,
    onBlocked,

    onSpeaking: (id, isSpeaking) => {
      onUserSpeaking(id, isSpeaking ? SpeakingFlags.Voice : SpeakingFlags.None);
    },
  });

  let state: MediaState = 'connecting';
  let isDestroyed = false;

  /** What the voice server asked for. */
  let demand: SinkWantsPayload = { any: 100 };

  let local: Omit<LocalStreams, 'layers'> = { audioSsrc: 0, videoSsrc: 0, rtxSsrc: 0 };

  /** The flags and the ssrc. Nothing is sent before the user speaks for the first time. */
  let sentSpeaking = { flags: 0, ssrc: 0 };

  /** Everyone whose video is shown. */
  const videos = new Set<string>();

  let isQuiet = false;
  let quietTimer: ReturnType<typeof setTimeout> | undefined;
  let pingTimer: ReturnType<typeof setInterval> | undefined;

  const getQuality = () => {
    return kind === 'stream'
      ? getScreenQuality(demand, local.videoSsrc, source.getFormat())
      : getCameraQuality(demand, local.videoSsrc, { isQuiet, isFull: isFullQuality() });
  };

  /** Keeps what the browser has if it refuses. */
  const applyEncoding = async (sender: RTCRtpSender, encoding: RTCRtpEncodingParameters) => {
    const parameters = sender.getParameters();
    const names = Object.keys(encoding) as (keyof RTCRtpEncodingParameters)[];

    if (parameters.encodings?.length && names.some((name) => parameters.encodings[0][name] !== encoding[name])) {
      Object.assign(parameters.encodings[0], encoding);
      await sender.setParameters(parameters).catch(() => undefined);
    }
  };

  const applyQuality = () => {
    void applyEncoding(negotiator.own.audio.sender, { maxBitrate: getAudioBitrate() });

    if (source.getTrack('video')) {
      void applyEncoding(negotiator.own.video.sender, { ...getQuality() });
    }
  };

  const getLayers = (): VideoLayer[] => {
    const { width, height, frameRate, isSource } = source.getFormat();

    return layers.slice(0, 1).map((layer) => ({
      ...layer,
      ssrc: local.videoSsrc || layer.ssrc,
      rtx_ssrc: local.rtxSsrc || layer.rtx_ssrc,
      active: local.videoSsrc > 0,
      max_bitrate: getQuality().maxBitrate,
      max_framerate: frameRate,
      max_resolution: isSource ? { type: 'source', width: 0, height: 0 } : { type: 'fixed', width, height },
    }));
  };

  const reportSpeaking = () => {
    const isSpeaking = state === 'connected' && local.audioSsrc > 0 && source.isSpeaking();
    const flags = isSpeaking ? SpeakingFlags.Voice : SpeakingFlags.None;

    clearTimeout(quietTimer);

    if (isQuiet && isSpeaking) {
      isQuiet = false;
      applyQuality();
    } else if (!isSpeaking && !isQuiet) {
      quietTimer = setTimeout(() => {
        isQuiet = true;
        applyQuality();
      }, QUIET_AFTER);
    }

    if (flags !== sentSpeaking.flags) {
      onUserSpeaking(userId, flags);
    }

    // The voice server has to know which sound is the user's before it arrives.
    if (flags !== sentSpeaking.flags || (isSpeaking && local.audioSsrc !== sentSpeaking.ssrc)) {
      sentSpeaking = { flags, ssrc: local.audioSsrc };
      onSpeaking(flags, local.audioSsrc);
    }
  };

  const setVideo = (id: string, video: MediaStream | null) => {
    if (video || videos.has(id)) {
      videos[video ? 'add' : 'delete'](id);
      onVideo(id, video);
    }
  };

  const negotiator = createNegotiator({
    peer,
    isFirefox: browser.isFirefox,
    audioBitrate: getAudioBitrate(),

    onTransceiver: ({ sender, receiver }) => {
      cryptor?.addSender(sender);
      cryptor?.addReceiver(receiver);
    },

    onOffer,

    onLocalSsrcs: ({ audio, video, repeat }) => {
      const hasChanged = video !== local.videoSsrc || repeat !== local.rtxSsrc || audio !== local.audioSsrc;

      local = { audioSsrc: audio, videoSsrc: video, rtxSsrc: repeat };

      if (hasChanged) {
        onLocalStreams({ ...local, layers: getLayers() });
        applyQuality();
        reportSpeaking();
      }
    },

    onTrack: (id, track) => {
      if (track.kind === 'audio') {
        outputs.add(id, track);
      } else {
        setVideo(id, browser.createStream(track));
      }
    },

    onTrackEnd: (id, kindOfTrack) => {
      if (kindOfTrack === 'audio') {
        outputs.remove(id);
      } else {
        setVideo(id, null);
      }
    },
  });

  const checkPing = async () => {
    const ping = readPing(await peer.getStats());

    if (ping !== null && !isDestroyed) {
      onPing(ping);
    }
  };

  const handleStateChange = () => {
    const next = getState(peer);

    if (next === state || isDestroyed) {
      return;
    }

    state = next;
    clearInterval(pingTimer);

    if (state === 'connected') {
      pingTimer = setInterval(() => void checkPing(), PING_INTERVAL);
      void checkPing();
      applyQuality();
    }

    onStateChange(state);
    reportSpeaking();
  };

  const syncTracks = () => {
    void negotiator.setTrack('audio', source.getTrack('audio'));
    void negotiator.setTrack('video', source.getTrack('video'));
  };

  let format = source.getFormat();

  const unsubscribe = source.subscribe(() => {
    if (source.getFormat() !== format) {
      format = source.getFormat();
      applyQuality();

      if (local.videoSsrc > 0) {
        onLocalStreams({ ...local, layers: getLayers() });
      }
    }

    syncTracks();
    reportSpeaking();
  });

  peer.addEventListener('connectionstatechange', handleStateChange);
  peer.addEventListener('iceconnectionstatechange', handleStateChange);

  void negotiator.start();
  syncTracks();
  reportSpeaking();

  return {
    cryptor,

    setCodecs: (audio, video) => {
      cryptor?.setCodecs(audio, video);
      negotiator.setCodecs(audio, video);
    },

    setServerSdp: negotiator.setServerSdp,

    setUser: (id, audioSsrc, videoSsrc) => {
      cryptor?.setSsrcs(
        id,
        [audioSsrc, videoSsrc ?? 0].filter((ssrc) => ssrc > 0),
      );

      negotiator.setUser(id, audioSsrc, videoSsrc);
    },

    removeUser: (id) => {
      cryptor?.removeUser(id);
      negotiator.removeUser(id);
      outputs.remove(id);
      setVideo(id, null);
    },

    setDemand: (wants) => {
      demand = wants;
      applyQuality();
    },

    update: () => {
      outputs.update();
      applyQuality();
    },

    play: outputs.play,

    destroy: () => {
      isDestroyed = true;
      clearTimeout(quietTimer);
      clearInterval(pingTimer);
      unsubscribe();
      outputs.destroy();
      cryptor?.destroy();
      negotiator.close();
      videos.forEach((id) => setVideo(id, null));
    },
  };
};
