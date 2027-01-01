import { NATIVE_VIDEO_MESSAGE, type NativeVideoMessage, type NativeVoice } from './types';

/** Chrome's own way to make a video out of pictures. TypeScript doesn't know it. */
declare class MediaStreamTrackGenerator extends MediaStreamTrack {
  constructor(options: { kind: 'video' });

  writable: WritableStream<VideoFrame>;
}

/** The module's videos as streams for a `<video>`. */
export const createNativeVideos = (voice: NativeVoice) => {
  const generators = new Map<string, MediaStreamTrackGenerator>();

  const receive = (port: MessagePort, generator: MediaStreamTrackGenerator) => {
    const writer = generator.writable.getWriter();

    port.onmessage = ({ data: frame }: MessageEvent<VideoFrame>) => {
      writer.write(frame).then(
        () => port.postMessage(null),
        () => frame.close(),
      );
    };
  };

  window.addEventListener('message', ({ data, source, ports: [port] }: MessageEvent<NativeVideoMessage | null>) => {
    if (source !== window || data?.type !== NATIVE_VIDEO_MESSAGE) {
      return;
    }

    const generator = generators.get(data.id);

    if (generator) {
      receive(port, generator);
    } else {
      port.close();
    }
  });

  const close = (id: string) => {
    const generator = generators.get(id);

    if (generator) {
      generators.delete(id);
      voice.closeVideo(id);
      generator.stop();
    }
  };

  return {
    open: (id: string) => {
      close(id);

      const generator = new MediaStreamTrackGenerator({ kind: 'video' });

      generators.set(id, generator);
      voice.openVideo(id);

      return new MediaStream([generator]);
    },

    close,
  };
};

export type NativeVideos = ReturnType<typeof createNativeVideos>;
