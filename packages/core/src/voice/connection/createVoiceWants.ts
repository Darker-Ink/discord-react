import { isEqual } from '@core/lib';
import type { VideoLayer } from '@core/types';
import type { SinkWants } from '@core/voice/gateway/payloads';
import { createOffscreenVideos } from './createOffscreenVideos';
import { getVideoWant } from './videoLadder';
import type { VideoView, VideoWants, VideoWantsHandlers } from './types';

const BEST = 100;

interface VoiceWantsOptions extends VideoWantsHandlers {
  getView: () => VideoView;
  isStage: () => boolean;
}

interface Video {
  ssrc: number;
  quality: number;
}

/** The focused person is best in the layer that says so. The others share a smaller one, if there is. */
const chooseVideo = (videos: Video[], isFocused: boolean) => {
  return videos.find(({ quality }) => (quality === BEST) === isFocused) ?? videos[0];
};

/** What a call or voice channel asks for. The more videos there are, the smaller each one gets. */
export const createVoiceWants = ({ getView, isStage, onChange, onUser }: VoiceWantsOptions): VideoWants => {
  const audio = new Map<string, number>();
  const videos = new Map<string, Video[]>();

  /** Which video of someone is shown. */
  const chosen = new Map<string, number>();

  let isStarted = false;
  let sent: SinkWants | null = null;

  const update = () => {
    const { focusedUserId, isPictureInPicture, isVisible, shown, isMuted, isVideoDisabled } = getView();
    const users = [...videos.keys()];
    const want = getVideoWant(users.filter((userId) => !isVideoDisabled(userId)).length);
    const hidden = offscreen.update(users, (userId) => shown === null || shown.has(userId));
    const wants: SinkWants = { any: 0 };

    for (const [userId, ssrc] of audio) {
      wants[ssrc] = isMuted(userId) ? 0 : BEST;
    }

    for (const [userId, all] of videos) {
      const isFocused = userId === focusedUserId && !isPictureInPicture && want < BEST;
      const video = chooseVideo(all, isFocused);
      const isWanted = isVisible && !isVideoDisabled(userId) && !hidden.has(userId);

      for (const { ssrc } of all) {
        wants[ssrc] = isWanted && ssrc === video.ssrc ? (isFocused ? BEST : want) : 0;
      }

      if (chosen.get(userId) !== video.ssrc) {
        chosen.set(userId, video.ssrc);
        onUser(userId, audio.get(userId) ?? 0, video.ssrc);
      }
    }

    if (isStarted && !isEqual(wants, sent)) {
      sent = wants;
      onChange(wants);
    }
  };

  const offscreen = createOffscreenVideos(isStage, update);

  const setAudio = (userId: string, ssrc: number) => {
    if (ssrc > 0) {
      audio.set(userId, ssrc);
    } else {
      audio.delete(userId);
    }
  };

  const setVideos = (userId: string, layers: VideoLayer[]) => {
    const active = layers.flatMap(({ active: isActive, ssrc, quality = BEST }) => {
      return isActive && ssrc ? [{ ssrc, quality }] : [];
    });

    if (active.length > 0) {
      videos.set(userId, active);
    } else if (videos.delete(userId)) {
      chosen.delete(userId);
      onUser(userId, audio.get(userId) ?? 0, 0);
    }
  };

  return {
    update,

    setAudio: (userId, ssrc) => {
      setAudio(userId, ssrc);
      update();
    },

    setVideo: (userId, audioSsrc, layers) => {
      setAudio(userId, audioSsrc);
      setVideos(userId, layers);
      update();
    },

    removeUser: (userId) => {
      audio.delete(userId);
      videos.delete(userId);
      chosen.delete(userId);
      update();
    },

    start: () => {
      isStarted = true;
      sent = null;
      update();
    },

    stop: () => {
      isStarted = false;
      offscreen.stop();
      audio.clear();
      videos.clear();
      chosen.clear();
    },
  };
};
