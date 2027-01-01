import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Popout } from 'discord-mana';
import { useRef } from 'react';
import { useLocation } from 'wouter';
import { useCamera } from '@/features/voice/hooks/useCamera';
import { useToggleIcon } from '@/shared/hooks/useAnimatedIcon';
import { CAMERA } from '@/shared/lib/iconAnimations';
import { getChannelPath } from '@/shared/lib/routes';
import { CameraMenu } from './CameraMenu';
import { PanelAction } from './PanelAction';

interface CameraButtonProps {
  channel: Channel;

  /** Whether others could see the user here. */
  canShare: boolean;

  /** Writes what it is next to the icon. */
  hasText?: boolean;
}

/** Turns the user's camera on and off. A right click chooses which one. */
export const CameraButton = ({ channel, canShare, hasText }: CameraButtonProps) => {
  const buttonRef = useRef<HTMLElement>(null);
  const [, navigate] = useLocation();
  const { isOn, isUnavailable, isDisabled, label, toggle } = useCamera(channel, canShare);
  const { icon, hoverProps } = useToggleIcon(CAMERA, isOn);

  const handleClick = () => {
    toggle();

    if (!isOn && !isUnavailable) {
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
          label={label}
          text={hasText ? intl.string(t.VIDEO) : undefined}
          isActive={isOn}
          isUnavailable={isUnavailable}
          isDisabled={isDisabled}
          aria-pressed={isOn}
          onClick={handleClick}
          onContextMenu={isUnavailable ? undefined : openMenu}
          {...hoverProps}
        >
          {icon}
        </PanelAction>
      )}
    </Popout>
  );
};
