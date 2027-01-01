import type { FrameCryptor } from '@discord/core';
import type { Direction, FrameStreams, Keys, WorkerMessage } from './messages';

/** How Chrome did it before there was a standard. */
type WithStreams = (RTCRtpSender | RTCRtpReceiver) & { createEncodedStreams: () => FrameStreams };

/** Everything that's sent and received goes through a worker, so a busy page doesn't hold up the sound. */
export const createCryptor = (): FrameCryptor => {
  const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module', name: 'call-encryption' });

  const post = (message: WorkerMessage, transfer: Transferable[] = []) => worker.postMessage(message, transfer);

  const transform = (target: RTCRtpSender | RTCRtpReceiver, direction: Direction) => {
    if ('transform' in target) {
      target.transform = new RTCRtpScriptTransform(worker, { direction });

      return;
    }

    const { readable, writable } = (target as WithStreams).createEncodedStreams();

    post({ type: 'streams', direction, readable, writable }, [readable, writable]);
  };

  return {
    addSender: (sender) => transform(sender, 'encrypt'),
    addReceiver: (receiver) => transform(receiver, 'decrypt'),
    setCodecs: (audio, video) => post({ type: 'codecs', audio, video }),
    setSsrcs: (userId, audio, video) => post({ type: 'ssrcs', userId, audio, video }),
    setSenderKeys: (keys) => post({ type: 'sender-keys', keys: keys as Keys | null }),
    setReceiverKeys: (userId, keys) => post({ type: 'receiver-keys', userId, keys: keys as Keys | null }),
    removeUser: (userId) => post({ type: 'remove-user', userId }),
    destroy: () => worker.terminate(),
  };
};
