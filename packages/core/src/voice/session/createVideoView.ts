import type { ActionContext } from '@core/actions/context';
import { SECOND } from '@core/constants';
import type { VoiceBrowser } from '@core/voice/browser';
import type { ShownVideo, VideoView } from '@core/voice/connection/types';
import { parseStreamKey } from '@core/voice/streamKey';
import { getUserVolume } from '@core/voice/volumes';

/** Videos still come for a while after the window was hidden. */
const HIDDEN_TIMEOUT = 30 * SECOND;

/** Cameras have no stream key. */
const getVideoId = (streamKey: string | null, userId: string) => streamKey ?? userId;

/** What the app shows of the videos. The ones that nobody sees aren't asked for. */
export const createVideoView = ({ stores }: ActionContext, browser: VoiceBrowser, onChange: () => void) => {
  /** Null until the app says for the first time what it shows. */
  let shown: Map<string, ShownVideo> | null = null;

  let isVisible = true;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const setVisible = (next: boolean) => {
    if (next !== isVisible) {
      isVisible = next;
      onChange();
    }
  };

  browser.onVisibilityChange(() => {
    clearTimeout(timer);

    if (browser.isVisible()) {
      setVisible(true);
    } else {
      timer = setTimeout(() => setVisible(false), HIDDEN_TIMEOUT);
    }
  });

  return {
    /** Null when it isn't shown anymore. */
    setShown: (streamKey: string | null, userId: string, video: ShownVideo | null) => {
      shown ??= new Map();

      if (video) {
        shown.set(getVideoId(streamKey, userId), video);
      } else {
        shown.delete(getVideoId(streamKey, userId));
      }

      onChange();
    },

    get: (streamKey: string | null): VideoView => {
      const { settings } = stores.userSettings.getState();
      const { channelId } = stores.ownVoice.getState();
      const screen = streamKey === null ? undefined : shown?.get(streamKey);

      return {
        focusedUserId: stores.callParticipants.getState().calls[channelId ?? '']?.focusedId ?? null,
        isPictureInPicture: stores.callViews.getState().isPictureInPicture,
        isVisible,
        shown: streamKey === null ? shown : screen ? new Map([[parseStreamKey(streamKey).ownerId, screen]]) : null,
        isMuted: (userId) => getUserVolume(settings, 'voice', userId).isMuted,
        isVideoDisabled: (userId) => stores.callVideos.getState().disabledUserIds.has(userId),
      };
    },
  };
};

export type VideoViewReader = ReturnType<typeof createVideoView>;
