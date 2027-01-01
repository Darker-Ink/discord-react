import { createReceivers } from './createReceivers';
import { createSender } from './createSender';
import { loadDave } from './loadDave';
import type { Direction, FrameStreams, TransformOptions, WorkerMessage } from './messages';
import type { Frame } from './transformFrame';

interface TransformEvent extends Event {
  transformer: FrameStreams & { options: TransformOptions };
}

const loading = loadDave().then((dave) => ({ sender: createSender(dave), receivers: createReceivers(dave) }));

/** Frames that can't be encrypted or decrypted are left out. */
const pipe = ({ readable, writable }: FrameStreams, direction: Direction) => {
  const frames = new TransformStream<Frame, Frame>({
    transform: async (frame, controller) => {
      const { sender, receivers } = await loading;
      const change = direction === 'encrypt' ? sender.encrypt : receivers.decrypt;

      try {
        // Empty ones only keep the connection open.
        if (frame.data.byteLength === 0 || change(frame)) {
          controller.enqueue(frame);
        }
      } catch (error) {
        console.warn(`A frame is missing because the library couldn't ${direction} it`, error);
      }
    },
  });

  void readable.pipeThrough(frames).pipeTo(writable);
};

const handleMessage = async (message: WorkerMessage) => {
  if (message.type === 'streams') {
    pipe(message, message.direction);

    return;
  }

  const { sender, receivers } = await loading;

  switch (message.type) {
    case 'codecs':
      sender.setCodecs(message.audio, message.video);

      break;

    case 'sender-keys':
      sender.setKeys(message.keys);

      break;

    case 'receiver-keys':
      receivers.setKeys(message.userId, message.keys);

      break;

    case 'ssrcs':
      receivers.setSsrcs(message.userId, message.audio, message.video);

      break;

    case 'remove-user':
      receivers.remove(message.userId);
  }
};

self.addEventListener('message', ({ data }: MessageEvent<WorkerMessage>) => void handleMessage(data));

self.addEventListener('rtctransform', (event) => {
  const { transformer } = event as TransformEvent;

  pipe(transformer, transformer.options.direction);
});
