import { ChannelType, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { voiceModals } from '@/features/voice/modals';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { useDevices } from './useDevices';
import { useVideoLimit } from './useVideoLimit';

/** Stages of this size can't have more with a better boost level. */
const MAX_STAGE_LIMIT = 300;

/** What a button for the user's camera needs. `canShare` is whether others could see the user in the channel. */
export const useCamera = (channel: Channel, canShare: boolean) => {
  const isOn = useClientStore('ownVoice', ({ selfVideo }) => selfVideo);
  const { selected } = useDevices('camera');
  const { limit, isReached } = useVideoLimit(channel);
  const isUnavailable = selected.isDisabled ?? false;

  const getLabel = () => {
    if (isReached && !isOn) {
      if (channel.type === ChannelType.GuildStageVoice) {
        return intl.string(
          limit >= MAX_STAGE_LIMIT ? t.CAMERA_DISABLED_STAGE_LIMIT_REACHED_MAX : t.CAMERA_DISABLED_STAGE_LIMIT_REACHED,
        );
      }

      return intl.formatToPlainString(t.CAMERA_DISABLED_LIMIT_REACHED, { limit });
    }

    if (!canShare) {
      return intl.string(t.ACTIVITY_PANEL_GO_LIVE_TOOLTIP_NO_PERMISSION_IN_VOICE);
    }

    if (isUnavailable) {
      return intl.string(t.CAMERA_UNAVAILABLE);
    }

    return intl.string(isOn ? t.CAMERA_OFF : t.CAMERA_ON);
  };

  return {
    isOn,

    /** There's no camera. A click says so. */
    isUnavailable,

    isDisabled: !isOn && (!canShare || isReached),
    label: getLabel(),

    toggle: () => {
      if (isUnavailable) {
        void voiceModals.cameraUnavailable.open();
      } else if (!isOn && client.settings.get('alwaysPreviewVideo')) {
        void voiceModals.cameraPreview.open();
      } else {
        client.voice.setSelfVideo(!isOn);
      }
    },
  };
};
