import type { VoiceBrowser } from '@core/voice/browser';
import { createSource } from '@core/voice/media/createSource';
import type { VideoFormat } from '@core/voice/media/types';

/** Asks the user what to share. Rejects when they don't want to. */
export const openScreen = async (browser: VoiceBrowser, format: VideoFormat, onEnd: () => void) => {
  const { source, setTracks, setSpeaking } = createSource(format);
  const { video, audio } = await browser.openScreen(format);

  const stop = () => {
    video.stop();
    audio?.stop();
  };

  setTracks({ video, audio });
  setSpeaking(audio !== null);

  // The browser has its own button for it, and a shared window can be closed.
  video.addEventListener('ended', onEnd);

  return { source, video, stop };
};

export type Screen = Awaited<ReturnType<typeof openScreen>>;
