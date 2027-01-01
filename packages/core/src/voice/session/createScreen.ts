import type { VoiceBrowser } from '@core/voice/browser';
import { createSource } from '@core/voice/media/createSource';
import type { VideoFormat } from '@core/voice/media/types';

interface ScreenSettings {
  format: VideoFormat;
  hasSound: boolean;
}

/** Asks the user what to share. Rejects when they don't want to. */
export const openScreen = async (browser: VoiceBrowser, settings: ScreenSettings, onEnd: () => void) => {
  const { source, setTracks, setSpeaking, setFormat } = createSource(settings.format);
  const open = ({ format, hasSound }: ScreenSettings) => browser.openScreen({ ...format, hasSound });

  let tracks: Awaited<ReturnType<typeof open>>;

  const stop = () => {
    tracks.video.stop();
    tracks.audio?.stop();
  };

  const setScreen = (next: typeof tracks) => {
    tracks = next;

    // The browser has its own button for it, and a shared window can be closed.
    next.video.addEventListener('ended', () => {
      if (tracks === next) {
        onEnd();
      }
    });

    setTracks(next);
    setSpeaking(next.audio !== null);
  };

  setScreen(await open(settings));

  return {
    source,
    getVideo: () => tracks.video,
    stop,

    /** Asks again, and shares that instead. What was shared goes on when they change their mind. */
    change: async (next: ScreenSettings) => {
      const opened = await open(next);

      stop();
      setFormat(next.format);
      setScreen(opened);
    },

    setFormat: async (format: VideoFormat) => {
      setFormat(format);

      // It's only larger than it has to be if the browser refuses.
      await browser.resizeScreen(tracks.video, format).catch(() => undefined);
    },
  };
};

export type Screen = Awaited<ReturnType<typeof openScreen>>;
