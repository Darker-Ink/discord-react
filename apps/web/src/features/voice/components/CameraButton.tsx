import { ChannelType, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Popout } from 'discord-mana';
import { useRef } from 'react';
import { useLocation } from 'wouter';
import { useDevices } from '@/features/voice/hooks/useDevices';
import { useVideoLimit } from '@/features/voice/hooks/useVideoLimit';
import { voiceModals } from '@/features/voice/modals';
import { useToggleIcon } from '@/shared/hooks/useAnimatedIcon';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { CAMERA } from '@/shared/lib/iconAnimations';
import { getChannelPath } from '@/shared/lib/routes';
import { CameraMenu } from './CameraMenu';
import { PanelAction } from './PanelAction';

/** Stages of this size can't have more with a better boost level. */
const MAX_STAGE_LIMIT = 300;

interface CameraButtonProps {
  channel: Channel;

  /** Whether others could see the user here. */
  canShare: boolean;
}

/** Turns the user's camera on and off. A right click chooses which one. */
export const CameraButton = ({ channel, canShare }: CameraButtonProps) => {
  const buttonRef = useRef<HTMLElement>(null);
  const [, navigate] = useLocation();
  const isOn = useClientStore('ownVoice', ({ selfVideo }) => selfVideo);
  const { selected } = useDevices('camera');
  const { limit, isReached } = useVideoLimit(channel);
  const { icon, hoverProps } = useToggleIcon(CAMERA, isOn);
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

  const toggle = () => {
    if (isUnavailable) {
      void voiceModals.cameraUnavailable.open();

      return;
    }

    client.voice.setSelfVideo(!isOn);

    if (!isOn) {
      navigate(getChannelPath(channel.guild_id, channel.id));
    }
  };

  return (
    <Popout
      targetElementRef={buttonRef}
      position="top"
      align="center"
      animation={Popout.Animation.FADE}
      renderPopout={({ closePopout }) => <CameraMenu onClose={closePopout} />}
    >
      {({ onClick: openMenu }) => (
        <PanelAction
          innerRef={buttonRef}
          label={getLabel()}
          isActive={isOn}
          isUnavailable={isUnavailable}
          isDisabled={!isOn && (!canShare || isReached)}
          aria-pressed={isOn}
          onClick={toggle}
          onContextMenu={isUnavailable ? undefined : openMenu}
          {...hoverProps}
        >
          {icon}
        </PanelAction>
      )}
    </Popout>
  );
};
