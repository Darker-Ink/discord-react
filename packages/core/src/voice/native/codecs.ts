import type { VoiceCodec } from '@core/voice/gateway/payloads';
import type { NativeCodec, NativeOptions } from './types';

/** In the order that Discord prefers them in. */
const VIDEO_CODECS = ['AV1', 'H265', 'H264', 'VP8'];

/** The module calls this one by an older name. */
const AV1 = { usual: 'AV1', native: 'AV1X' };

const OPUS = { name: 'opus', payloadType: 120, rate: 48_000, samples: 960, bitrate: 64_000 };
const FIRST_VIDEO_TYPE = 101;
const PRIORITY_STEP = 1000;

const H264_PARAMS = { 'level-asymmetry-allowed': '1', 'packetization-mode': '1' };

/** What's sent can be better than what has to be understood. */
const H264_PROFILES = { encode: '4d0033', decode: '42e034' };

export interface CodecSupport {
  canEncodeH265: boolean;
  canDecodeH265: boolean;
}

/** What the computer can send and show, as the voice server wants to know it. */
export const getNativeCodecs = (codecs: NativeCodec[], { canEncodeH265, canDecodeH265 }: CodecSupport) => {
  const videos = VIDEO_CODECS.flatMap((name) => {
    const codec = codecs.find((other) => other.name === name || (name === AV1.usual && other.name === AV1.native));

    if (!codec) {
      return [];
    }

    return name === 'H265'
      ? [{ name, encode: codec.encode && canEncodeH265, decode: codec.decode && canDecodeH265 }]
      : [{ name, encode: codec.encode, decode: codec.decode }];
  });

  return [
    { name: OPUS.name, type: 'audio', priority: PRIORITY_STEP, payload_type: OPUS.payloadType, rtx_payload_type: null },

    ...videos.map(({ name, encode, decode }, index) => ({
      name,
      type: 'video' as const,
      priority: PRIORITY_STEP * (index + 1),
      payload_type: FIRST_VIDEO_TYPE + 2 * index,
      rtx_payload_type: FIRST_VIDEO_TYPE + 2 * index + 1,
      encode,
      decode,
    })),
  ] satisfies VoiceCodec[];
};

const getParams = (name: string, profile: string) => ({
  ...(name === 'H264' && { ...H264_PARAMS, 'profile-level-id': profile }),
  ...(name === 'H265' && { 'software-h265': '0' }),
  ...(name === AV1.usual && { 'hardware-av1-decode': '1' }),
  'reset-on-errors': '1',
  'fallback-on-consecutive-errors': '1',
  'hardware-h264': '0',
});

const toNative = ({ name, payload_type: type, rtx_payload_type: rtxType }: VoiceCodec, profile: string) => ({
  name: name === AV1.usual ? AV1.native : name,
  type,
  rtxType: rtxType ?? 0,
  params: getParams(name, profile),
});

/** What the module needs once the voice server chose. Screens have their sound in stereo. */
export const getCodecOptions = (codecs: VoiceCodec[], videoCodec: string, isStereo: boolean): NativeOptions => {
  const videos = codecs.filter(({ type }) => type === 'video');
  const chosen = videos.find(({ name }) => name === videoCodec);
  const audio = { name: OPUS.name, type: OPUS.payloadType, freq: OPUS.rate };

  return {
    audioEncoder: { ...audio, pacsize: OPUS.samples, channels: isStereo ? 2 : 1, rate: OPUS.bitrate },
    audioDecoders: [{ ...audio, channels: 2, params: { stereo: '1' } }],
    videoEncoder: chosen ? toNative(chosen, H264_PROFILES.encode) : { name: '', type: 0, rtxType: 0, params: {} },
    videoDecoders: videos.map((codec) => toNative(codec, H264_PROFILES.decode)),
  };
};
