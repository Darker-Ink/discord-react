import type { ActionContext } from '@core/actions/context';
import { MINUTE, Routes, SECOND } from '@core/constants';
import { getUserSetting } from '@core/userSettings';
import type { VoiceBrowser } from '@core/voice/browser';

const DELAYS = { first: SECOND / 2, usual: 5 * MINUTE, afterFailure: MINUTE };
const MAX_SIZE = { width: 512, height: 288 };

/** Others see a picture of the user's screen before they watch it. Returns how to stop. */
export const startPreviewUploads = ({ rest, stores }: ActionContext, browser: VoiceBrowser, streamKey: string) => {
  let timer: ReturnType<typeof setTimeout>;
  let isStopped = false;

  const isDisabled = () => getUserSetting(stores.userSettings.getState().settings, 'disableStreamPreviews');

  const upload = async () => {
    const track = stores.callVideos.getState().screens[streamKey]?.stream?.getVideoTracks()[0];

    const thumbnail =
      track && !isDisabled() ? await browser.captureFrame(track, MAX_SIZE.width, MAX_SIZE.height) : null;

    if (!thumbnail || isStopped) {
      return;
    }

    await rest.post(Routes.streams.preview(streamKey), { body: { thumbnail } });
  };

  const run = async () => {
    const delay = await upload().then(
      () => DELAYS.usual,
      () => DELAYS.afterFailure,
    );

    if (!isStopped) {
      timer = setTimeout(() => void run(), delay);
    }
  };

  timer = setTimeout(() => void run(), DELAYS.first);

  return () => {
    isStopped = true;
    clearTimeout(timer);
  };
};
