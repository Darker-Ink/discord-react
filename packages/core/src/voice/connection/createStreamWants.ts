import { isEqual } from '@core/lib';
import type { SinkWantsPayload } from '@core/voice/gateway/payloads';
import type { VideoView, VideoWants, VideoWantsHandlers } from './types';

const BEST = 100;

interface StreamWantsOptions extends VideoWantsHandlers {
  getView: () => VideoView;
}

/** What someone who watches a shared screen asks for. It's the best quality, and how large it's shown. */
export const createStreamWants = ({ getView, onChange, onUser }: StreamWantsOptions): VideoWants => {
  let owner: { userId: string; audioSsrc: number; videoSsrc: number } | null = null;
  let isStarted = false;
  let sent: SinkWantsPayload | null = null;

  const getWants = (userId: string, ssrc: number): SinkWantsPayload => {
    const { isVisible, shown } = getView();
    const { pixelCount = 0, zoom = 1 } = shown?.get(userId) ?? {};

    return isVisible ? { [ssrc]: BEST, pixelCounts: { [ssrc]: Math.floor(pixelCount * zoom * zoom) } } : { [ssrc]: 0 };
  };

  const update = () => {
    if (!isStarted || !owner || owner.videoSsrc === 0) {
      return;
    }

    const wants = getWants(owner.userId, owner.videoSsrc);

    if (!isEqual(wants, sent)) {
      sent = wants;
      onChange(wants);
    }
  };

  return {
    update,
    setAudio: () => undefined,

    setVideo: (userId, audioSsrc, layers) => {
      const videoSsrc = layers.find(({ active }) => active)?.ssrc ?? 0;

      owner = { userId, audioSsrc, videoSsrc };
      onUser(userId, audioSsrc, videoSsrc);
      update();
    },

    removeUser: (userId) => {
      if (owner?.userId === userId) {
        owner = null;
      }
    },

    start: () => {
      isStarted = true;
      sent = null;
      update();
    },

    stop: () => {
      isStarted = false;
      owner = null;
    },
  };
};
