import type { VoiceCodec } from '@core/voice/gateway/payloads';
import { readLines, type HeaderExtension, type MediaKind, type OfferSection } from './readOffer';

/** Someone's sound or video, and where it's received. */
export interface RemoteStream {
  userId: string;
  ssrc: number;
}

interface AnswerOptions {
  /** What the voice server sent. It's only about how to reach it. */
  serverSdp: string;

  sections: OfferSection[];
  extensions: HeaderExtension[];

  /** What's received in a section, by its mid. */
  streams: ReadonlyMap<string, RemoteStream>;

  codecs: Record<MediaKind, VoiceCodec>;

  /** Saves traffic while nobody speaks. Discord turns it off next to a video, to keep both in step. */
  allowSilence: boolean;

  isFirefox: boolean;
}

/** In kilobits per second. */
const MAX_VIDEO_BITRATE = 2500;

const TRANSPORT_WIDE = 'http://www.ietf.org/id/draft-holmer-rmcat-transport-wide-cc-extensions-01';
const AUDIO_LEVEL = 'urn:ietf:params:rtp-hdrext:ssrc-audio-level';

const VIDEO_EXTENSIONS: ReadonlySet<string> = new Set([
  'urn:ietf:params:rtp-hdrext:toffset',
  'http://www.webrtc.org/experiments/rtp-hdrext/abs-send-time',
  'urn:3gpp:video-orientation',
  TRANSPORT_WIDE,
  'http://www.webrtc.org/experiments/rtp-hdrext/playout-delay',
]);

const AUDIO_EXTENSIONS: ReadonlySet<string> = new Set([AUDIO_LEVEL, TRANSPORT_WIDE]);
const FIREFOX_AUDIO_EXTENSIONS: ReadonlySet<string> = new Set([AUDIO_LEVEL]);

const VIDEO_FEEDBACK = ['ccm fir', 'nack', 'nack pli', 'goog-remb', 'transport-cc'];

const REQUIRED_PARTS = ['a=fingerprint', 'a=ice-ufrag', 'a=ice-pwd', 'a=candidate', 'c='];

/** Whether the voice server's answer says how to reach it. */
export const isServerSdp = (sdp: string) => REQUIRED_PARTS.every((part) => sdp.includes(part));

/** The server only sends if there's someone to hear, and only listens if this side sends. */
const getDirection = ({ direction }: OfferSection, hasStream: boolean) => {
  const sends = hasStream && direction !== 'sendonly' && direction !== 'inactive';
  const receives = direction === 'sendrecv' || direction === 'sendonly';

  return sends ? (receives ? 'sendrecv' : 'sendonly') : receives ? 'recvonly' : 'inactive';
};

const getAudioLines = ({ payload_type: type }: VoiceCodec, { allowSilence, isFirefox }: AnswerOptions) => [
  `a=rtpmap:${type} opus/48000/2`,
  `a=fmtp:${type} minptime=10;useinbandfec=1;usedtx=${allowSilence ? 1 : 0}`,
  ...(isFirefox ? [] : [`a=rtcp-fb:${type} transport-cc`]),
  'a=maxptime:60',
];

const getVideoLines = ({ name, payload_type: type, rtx_payload_type: repeatType }: VoiceCodec) => {
  const details = name === 'H264' ? ';level-asymmetry-allowed=1;packetization-mode=1;profile-level-id=42e01f' : '';

  return [
    `a=rtpmap:${type} ${name}/90000`,
    `a=fmtp:${type} x-google-max-bitrate=${MAX_VIDEO_BITRATE}${details}`,
    ...VIDEO_FEEDBACK.map((feedback) => `a=rtcp-fb:${type} ${feedback}`),
    ...(repeatType === null ? [] : [`a=rtpmap:${repeatType} rtx/90000`, `a=fmtp:${repeatType} apt=${type}`]),
  ];
};

const getStreamLines = ({ userId, ssrc }: RemoteStream, kind: MediaKind, hasRepeat: boolean) => {
  const name = `${userId}-${ssrc}`;
  const track = `${kind === 'audio' ? 'a' : 'v'}${name}`;
  const ssrcs = hasRepeat ? [ssrc, ssrc + 1] : [ssrc];

  return [
    `a=msid:${name} ${track}`,
    ...(hasRepeat ? [`a=ssrc-group:FID ${ssrcs.join(' ')}`] : []),
    ...ssrcs.map((id) => `a=ssrc:${id} cname:${name}`),
  ];
};

const getExtensions = (kind: MediaKind, isFirefox: boolean) => {
  return kind === 'video' ? VIDEO_EXTENSIONS : isFirefox ? FIREFOX_AUDIO_EXTENSIONS : AUDIO_EXTENSIONS;
};

const createStoppedSection = ({ kind, mid }: OfferSection, { codecs }: AnswerOptions) => [
  `m=${kind} 0 UDP/TLS/RTP/SAVPF ${codecs[kind].payload_type}`,
  'c=IN IP4 0.0.0.0',
  `a=mid:${mid}`,
  'a=inactive',
];

const createSection = (section: OfferSection, options: AnswerOptions, server: string[]) => {
  const { kind, mid } = section;
  const codec = options.codecs[kind];
  const stream = options.streams.get(mid);
  const extensions = getExtensions(kind, options.isFirefox);
  const repeatType = codec.rtx_payload_type;
  const port = server.find((line) => line.startsWith('m='))?.split(' ')[1] ?? '9';
  const payloadTypes = repeatType === null ? [codec.payload_type] : [codec.payload_type, repeatType];

  return [
    `m=${kind} ${port} UDP/TLS/RTP/SAVPF ${payloadTypes.join(' ')}`,
    ...server.filter((line) => line.startsWith('c=')).slice(0, 1),
    ...server.filter((line) => line.startsWith('a=')),
    'a=setup:passive',
    `a=mid:${mid}`,
    'a=rtcp-mux',
    `a=${getDirection(section, stream !== undefined)}`,
    ...options.extensions.filter(({ uri }) => extensions.has(uri)).map(({ id, uri }) => `a=extmap:${id} ${uri}`),
    ...(kind === 'audio' ? getAudioLines(codec, options) : getVideoLines(codec)),
    ...(stream ? getStreamLines(stream, kind, repeatType !== null) : []),
  ];
};

/**
 * The answer that a browser would get from another browser. Discord's voice servers only say where they are, and tell
 * over their socket who sends what. So the rest is written here.
 */
export const createAnswer = (options: AnswerOptions) => {
  const server = readLines(options.serverSdp);
  const active = options.sections.filter(({ isStopped }) => !isStopped);

  const lines = [
    'v=0',
    'o=- 1420070400000 0 IN IP4 127.0.0.1',
    's=-',
    't=0 0',
    'a=msid-semantic: WMS *',
    `a=group:BUNDLE ${active.map(({ mid }) => mid).join(' ')}`,
    ...options.sections.flatMap((section) => {
      return section.isStopped ? createStoppedSection(section, options) : createSection(section, options, server);
    }),
  ];

  return `${lines.join('\r\n')}\r\n`;
};
