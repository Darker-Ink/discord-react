import type { Dave } from './loadDave';
import type { Keys } from './messages';
import { transformFrame, type Frame } from './transformFrame';
import type { Codec } from './wasm/libdave';

/** Encrypts what the user sends. */
export const createSender = (dave: Dave) => {
  const encryptor = new dave.Encryptor();

  const codecs: Record<string, Codec> = {
    opus: dave.Codec.Opus,
    VP8: dave.Codec.VP8,
    VP9: dave.Codec.VP9,
    H264: dave.Codec.H264,
    H265: dave.Codec.H265,
    AV1: dave.Codec.AV1,
  };

  let audioCodec: Codec = dave.Codec.Unknown;
  let videoCodec: Codec = dave.Codec.Unknown;

  /** Nothing is sent before it's known whether the call is encrypted. */
  let isReady = false;

  return {
    setCodecs: (audio: string, video: string) => {
      audioCodec = codecs[audio] ?? dave.Codec.Unknown;
      videoCodec = codecs[video] ?? dave.Codec.Unknown;
    },

    setKeys: (keys: Keys | null) => {
      encryptor.SetPassthroughMode(keys === null);
      encryptor.SetKeyRatchet(keys?.ratchet ?? null);
      isReady = true;
    },

    encrypt: (frame: Frame) => {
      const ssrc = frame.getMetadata().synchronizationSource;

      if (!isReady || ssrc === undefined) {
        return false;
      }

      const isAudio = frame instanceof RTCEncodedAudioFrame;
      const type = isAudio ? dave.MediaType.Audio : dave.MediaType.Video;

      encryptor.AssignSsrcToCodec(ssrc, isAudio ? audioCodec : videoCodec);

      return transformFrame({
        dave,
        frame,
        capacity: encryptor.GetMaxCiphertextByteSize(type, frame.data.byteLength),
        run: (pointer, length, capacity) => encryptor.Encrypt(type, ssrc, pointer, length, capacity),
      });
    },
  };
};
