import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Popout } from 'discord-mana';
import { useRef } from 'react';
import { useStreamsOf } from '@/features/voice/hooks/useStreamsOf';
import { useToggleIcon } from '@/shared/hooks/useAnimatedIcon';
import { client } from '@/shared/lib/client';
import { SCREEN_SHARE } from '@/shared/lib/iconAnimations';
import { PanelAction } from './PanelAction';
import { StreamsMenu } from './StreamsMenu';

interface ScreenShareButtonProps {
  channel: Channel;

  /** Whether others could see the user's screen here. */
  canShare: boolean;
}

/** Shares the user's screen. While there's something to stop, it opens a menu instead. */
export const ScreenShareButton = ({ channel, canShare }: ScreenShareButtonProps) => {
  const buttonRef = useRef<HTMLElement>(null);
  const { ownKey, watched } = useStreamsOf(channel);
  const isSharing = ownKey !== undefined;
  const { icon, hoverProps } = useToggleIcon(SCREEN_SHARE, isSharing);

  return (
    <Popout
      targetElementRef={buttonRef}
      position="top"
      align="center"
      animation={Popout.Animation.FADE}
      renderPopout={({ closePopout }) => <StreamsMenu channel={channel} onClose={closePopout} />}
    >
      {({ onClick: openMenu }) => (
        <PanelAction
          innerRef={buttonRef}
          label={intl.string(canShare ? t.SHARE_YOUR_SCREEN : t.ACTIVITY_PANEL_GO_LIVE_TOOLTIP_NO_PERMISSION_IN_VOICE)}
          isActive={isSharing}
          isDisabled={!canShare}
          aria-pressed={isSharing}
          onClick={isSharing || watched.length > 0 ? openMenu : () => void client.streams.start()}
          {...hoverProps}
        >
          {icon}
        </PanelAction>
      )}
    </Popout>
  );
};
