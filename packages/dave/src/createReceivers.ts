import type { Dave } from './loadDave';
import type { Keys } from './messages';
import { transformFrame, type Frame } from './transformFrame';
import type { Decryptor } from './wasm/libdave';

interface Receiver {
  decryptor: Decryptor | null;
  audio: number;
  video: number;
}

/** Decrypts what everyone else in a call sends. */
export const createReceivers = (dave: Dave) => {
  const receivers = new Map<string, Receiver>();

  /** Whose each ssrc is. */
  const owners = new Map<number, string>();

  const getReceiver = (userId: string) => {
    const receiver = receivers.get(userId) ?? { decryptor: null, audio: 0, video: 0 };

    receivers.set(userId, receiver);

    return receiver;
  };

  const release = (userId: string, { audio, video }: Receiver) => {
    for (const ssrc of [audio, video]) {
      if (owners.get(ssrc) === userId) {
        owners.delete(ssrc);
      }
    }
  };

  return {
    /** A video of null keeps the one that was there. */
    setSsrcs: (userId: string, audio: number, video: number | null) => {
      const receiver = getReceiver(userId);
      const next = [audio, video ?? receiver.video].filter((ssrc) => ssrc > 0);

      // Nobody can pass off their own sound as someone else's.
      if (next.some((ssrc) => (owners.get(ssrc) ?? userId) !== userId)) {
        return;
      }

      release(userId, receiver);
      next.forEach((ssrc) => owners.set(ssrc, userId));
      Object.assign(receiver, { audio, video: video ?? receiver.video });
    },

    setKeys: (userId: string, keys: Keys | null) => {
      const receiver = getReceiver(userId);

      receiver.decryptor ??= new dave.Decryptor();
      receiver.decryptor.TransitionToPassthroughMode(keys === null);
      receiver.decryptor.TransitionToKeyRatchet(keys?.ratchet ?? null);
    },

    remove: (userId: string) => {
      const receiver = receivers.get(userId);

      if (receiver) {
        release(userId, receiver);
        receiver.decryptor?.delete();
        receivers.delete(userId);
      }
    },

    decrypt: (frame: Frame) => {
      const userId = owners.get(frame.getMetadata().synchronizationSource ?? 0);
      const decryptor = userId === undefined ? null : receivers.get(userId)?.decryptor;

      if (!decryptor) {
        return false;
      }

      const type = frame instanceof RTCEncodedAudioFrame ? dave.MediaType.Audio : dave.MediaType.Video;

      return transformFrame({
        dave,
        frame,
        capacity: decryptor.GetMaxPlaintextByteSize(type, frame.data.byteLength),
        run: (pointer, length, capacity) => decryptor.Decrypt(type, pointer, length, capacity),
      });
    },
  };
};
