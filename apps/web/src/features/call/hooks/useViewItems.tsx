import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuCheckboxItem, MenuItem, WindowLaunchIcon } from 'discord-mana';
import { setToastsMuted, setVideoOnly, useAreToastsMuted, useIsVideoOnly } from '@/features/call/lib/callScreens';
import { usePoppedOutIds } from '@/features/call/lib/callWindows';
import { openTilePopout } from '@/features/call/lib/openPopouts';
import type { TileParticipant } from '@/features/call/lib/types';
import { callModals } from '@/features/call/modals';
import { renderCameraPreviewItem, useHasVideo } from '@/features/voice';
import { calls } from '@discord/settings';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { useCall } from './useCall';

/** What the user sees of a call, for menus. They read their children, so these can't be components. */
export const useViewItems = (channel: Channel) => {
  const { id: channelId } = channel;
  const poppedOutIds = usePoppedOutIds(channelId);
  const { participants, focusedId } = useCall(channelId);
  const ownId = useClientStore('ownVoice', ({ userId }) => userId) ?? '';
  const isCameraOn = useClientStore('ownVoice', ({ selfVideo }) => selfVideo);
  const hasVideo = useHasVideo(channel);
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
    /** Nothing for who has their own window already. */
    getPopOutItem: (participant: TileParticipant) => {
      const { id, kind, hasVideo } = participant;

      const label =
        kind === 'stream' ? t.CALL_TILE_POPOUT_STREAM : hasVideo ? t.CALL_TILE_POPOUT_VIDEO : t.CALL_TILE_POPOUT_USER;

      return (
        !poppedOutIds.has(id) && (
          <MenuItem
            id="call-tile-popout"
            label={intl.string(label)}
            icon={WindowLaunchIcon}
            action={() => openTilePopout(channel, participant)}
          />
        )
      );
    },

    grid: (
      <MenuCheckboxItem
        id="call-grid-view"
        label={intl.string(t.GRID_VIEW)}
        checked={focusedId === null}
        action={() => client.voice.setFocus(channelId, focusedId === null ? getFirstId() : null)}
      />
    ),

    ownCamera: isCameraOn && (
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

    /** Only while someone has their camera on, and never in a DM. */
    getFocusItem: (userId: string) =>
      hasVideo &&
      channel.guild_id && (
        <MenuItem
          id="focus-video"
          label={intl.string(focusedId === userId ? t.UNFOCUS_PARTICIPANT : t.FOCUS_PARTICIPANT)}
          action={() => client.voice.setFocus(channelId, focusedId === userId ? null : userId)}
        />
      ),

    cameraPreview: renderCameraPreviewItem(isCameraOn),
  };
};
