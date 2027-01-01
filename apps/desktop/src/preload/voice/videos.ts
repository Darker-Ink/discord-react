import { NATIVE_VIDEO_MESSAGE, type NativeVideoMessage } from '@discord/core/native';
import type { VoiceModule } from './module';

/** In microseconds, which is what videos count in. */
const MILLISECOND = 1000;

/** Hands the pictures of the module's videos to the page. Each one is only asked for once the last one was shown. */
export const createVideoPorts = (voice: VoiceModule) => {
  const ports = new Map<string, MessagePort>();

  const close = (id: string) => {
    ports.get(id)?.close();
    ports.delete(id);
    voice.setVideoOutputSink(id);
  };

  const open = (id: string) => {
    const { port1, port2 } = new MessageChannel();
    const message: NativeVideoMessage = { type: NATIVE_VIDEO_MESSAGE, id };

    port1.onmessage = () => voice.signalVideoOutputSinkReady(id);
    ports.set(id, port1);
    window.postMessage(message, '*', [port2]);

    voice.setVideoOutputSink(
      id,
      ({ data, width, height }) => {
        const frame = new VideoFrame(data, {
          format: 'RGBA',
          codedWidth: width,
          codedHeight: height,
          timestamp: performance.now() * MILLISECOND,
        });

        port1.postMessage(frame, [frame]);
      },
      true,
    );
  };

  return { open, close };
};
