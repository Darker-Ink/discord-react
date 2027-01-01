import type { VoiceBrowser } from '@core/voice/browser';
import { createSource } from '@core/voice/media/createSource';
import type { LocalSource, VideoFormat } from '@core/voice/media/types';
import type { Screen, ScreenDevice, ScreenSettings } from './types';

const openDevice = async (browser: VoiceBrowser, device: ScreenDevice, format: VideoFormat) => {
  const video = await browser.openCamera({
    deviceId: { exact: device.cameraId },
    width: { ideal: format.width },
    height: { ideal: format.height },
    frameRate: { ideal: format.frameRate },
  });

  const audio =
    device.microphoneId !== null
      ? await browser
          .openMicrophone({
            deviceId: { exact: device.microphoneId },
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          })
          .catch(() => null)
      : null;

  return { video, audio };
};

type BrowserScreen = Omit<Screen, 'connect'> & { source: LocalSource };

/** Asks the user what to share, unless it's a device. Rejects when they don't want to. */
export const openScreen = async (
  browser: VoiceBrowser,
  settings: ScreenSettings,
  onEnd: () => void,
): Promise<BrowserScreen> => {
  const { source, setTracks, setSpeaking, setFormat } = createSource(settings.format);

  const open = ({ format, device }: ScreenSettings) => {
    return device ? openDevice(browser, device, format) : browser.openScreen(format);
  };

  let { hasSound } = settings;
  let tracks: Awaited<ReturnType<typeof open>>;

  const syncSound = () => {
    const audio = hasSound ? tracks.audio : null;

    setTracks({ audio });
    setSpeaking(audio !== null);
  };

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

    setTracks({ video: next.video });
    syncSound();
  };

  setScreen(await open(settings));

  return {
    source,
    getVideo: () => browser.createStream(tracks.video),
    stop,

    change: async (next) => {
      const opened = await open(next);

      stop();
      hasSound = next.hasSound;
      setFormat(next.format);
      setScreen(opened);
    },

    canHaveSound: () => tracks.audio !== null,

    update: async ({ format, ...next }) => {
      hasSound = next.hasSound;
      syncSound();
      setFormat(format);

      // It's only larger than it has to be if the browser refuses.
      await browser.resizeScreen(tracks.video, format).catch(() => undefined);
    },
  };
};
