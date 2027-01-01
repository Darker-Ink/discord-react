import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Popout } from 'discord-mana';
import { useRef } from 'react';
import { ManageStreamsMenu, shareScreen, useOwnStream, useWatchedStreams } from '@/features/screen-share';
import { useToggleIcon } from '@/shared/hooks/useAnimatedIcon';
import { SCREEN_SHARE } from '@/shared/lib/iconAnimations';
import { PanelAction } from './PanelAction';

interface ScreenShareButtonProps {
  channel: Channel;

  /** Whether others could see the user's screen here. */
  canShare: boolean;

  /** Writes what it is next to the icon. */
  hasText?: boolean;
}

/** Shares the user's screen. While there's something to stop, it opens a menu instead. */
export const ScreenShareButton = ({ channel, canShare, hasText }: ScreenShareButtonProps) => {
  const buttonRef = useRef<HTMLElement>(null);
  const isSharing = useOwnStream() !== undefined;
  const watched = useWatchedStreams(channel.id);
  const { icon, hoverProps } = useToggleIcon(SCREEN_SHARE, isSharing);

  return (
    <Popout
      targetElementRef={buttonRef}
      position="top"
      align="center"
      animation={Popout.Animation.FADE}
      renderPopout={({ closePopout }) => <ManageStreamsMenu channelId={channel.id} onClose={closePopout} />}
    >
      {({ onClick: openMenu }) => (
        <PanelAction
          innerRef={buttonRef}
          label={intl.string(canShare ? t.SHARE_YOUR_SCREEN : t.ACTIVITY_PANEL_GO_LIVE_TOOLTIP_NO_PERMISSION_IN_VOICE)}
          text={hasText ? intl.string(t.GO_LIVE_SHARE_SCREEN) : undefined}
          isActive={isSharing}
          isDisabled={!canShare}
          aria-pressed={isSharing}
          onClick={isSharing || watched.length > 0 ? openMenu : shareScreen}
          {...hoverProps}
        >
          {icon}
        </PanelAction>
      )}
    </Popout>
  );
};
