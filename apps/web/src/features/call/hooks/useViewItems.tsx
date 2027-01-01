import { intl, t } from '@discord/i18n';
import { MenuCheckboxItem, MenuItem } from 'discord-mana';
import { setToastsMuted, setVideoOnly, useAreToastsMuted, useIsVideoOnly } from '@/features/call/lib/callScreens';
import { callModals } from '@/features/call/modals';
import { calls } from '@discord/settings';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { useCall } from './useCall';

/** What the user sees of a call, for menus. They read their children, so these can't be components. */
export const useViewItems = (channelId: string) => {
  const { participants, focusedId } = useCall(channelId);
  const ownId = useClientStore('ownVoice', ({ userId }) => userId) ?? '';
  const isVideoOnly = useIsVideoOnly(channelId);
  const areToastsMuted = useAreToastsMuted(channelId);
  const isCameraHidden = useClientStore('callVideos', ({ disabledUserIds }) => disabledUserIds.has(ownId));
  const isStreamHidden = useClientStore('callViews', ({ hiddenOwnStreams }) => hiddenOwnStreams.has(channelId));

  const isPreviewPaused = calls.use('pauseOwnStream');

  const toggleCamera = () => client.voice.setVideoDisabled(ownId, !isCameraHidden);
  const toggleStream = () => client.streams.setOwnHidden(channelId, !isStreamHidden);

  /** Without a choice, the first stream or person is large. */
  const getFirstId = () => (participants.find(({ kind }) => kind === 'stream') ?? participants[0])?.id ?? null;

  return {
    grid: (
      <MenuCheckboxItem
        id="call-grid-view"
        label={intl.string(t.GRID_VIEW)}
        checked={focusedId === null}
        action={() => client.voice.setFocus(channelId, focusedId === null ? getFirstId() : null)}
      />
    ),

    ownCamera: (
      <MenuCheckboxItem
        id="self-video-hide"
        label={intl.string(t.SHOW_SELF_VIDEO)}
        checked={!isCameraHidden}
        action={() =>
          isCameraHidden ? toggleCamera() : void callModals.hideOwnCamera.open({ onConfirm: toggleCamera })
        }
      />
    ),

    ownStream: (
      <MenuCheckboxItem
        id="self-stream-hide"
        label={intl.string(t.SHOW_SELF_STREAM)}
        checked={!isStreamHidden}
        action={() =>
          isStreamHidden ? toggleStream() : void callModals.hideOwnStream.open({ onConfirm: toggleStream })
        }
      />
    ),

    pausedPreview: (
      <MenuCheckboxItem
        id="self-stream-pause-preview-when-unfocused"
        label={intl.string(t.PAUSE_SELF_STREAM_PREVIEW_WHEN_UNFOCUSED)}
        checked={isPreviewPaused}
        action={() => calls.set('pauseOwnStream', !isPreviewPaused)}
      />
    ),

    withoutVideo: (
      <MenuCheckboxItem
        id="no-video-hide"
        label={intl.string(t.STREAM_SHOW_NON_VIDEO)}
        checked={!isVideoOnly}
        action={() => setVideoOnly(channelId, !isVideoOnly)}
      />
    ),

    toasts: (
      <MenuCheckboxItem
        id="show-call-chat-toasts"
        label={intl.string(t.SHOW_NEW_MESSAGE_PREVIEWS)}
        checked={!areToastsMuted}
        action={() => setToastsMuted(channelId, !areToastsMuted)}
      />
    ),

    /** Only for someone with a camera. */
    getFocusItem: (userId: string) => {
      const hasVideo = participants.some(
        ({ id, ...person }) => id === userId && person.kind === 'user' && person.hasVideo,
      );

      return (
        hasVideo && (
          <MenuItem
            id="focus-video"
            label={intl.string(focusedId === userId ? t.UNFOCUS_PARTICIPANT : t.FOCUS_PARTICIPANT)}
            action={() => client.voice.setFocus(channelId, focusedId === userId ? null : userId)}
          />
        )
      );
    },
  };
};
