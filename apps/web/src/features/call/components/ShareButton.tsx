import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ManageStreamsMenu, shareScreen, stopSharing, useOwnStream } from '@/features/screen-share';
import { useToggleIcon } from '@/shared/hooks/useAnimatedIcon';
import { SCREEN_SHARE } from '@/shared/lib/iconAnimations';
import { useFullScreen } from '@/shared/hooks/useFullScreen';
import { TrayButton } from './TrayButton';

interface ShareButtonProps {
  channel: Channel;

  /** Whether others could see the user's screen here. */
  canShare: boolean;
}

/** Shares the user's screen, or stops that. While it's shared, there's a menu for the rest. */
export const ShareButton = ({ channel, canShare }: ShareButtonProps) => {
  const { leaveFullScreen } = useFullScreen();
  const isSharing = useOwnStream() !== undefined;
  const { icon, hoverProps } = useToggleIcon(SCREEN_SHARE, isSharing);

  const getLabel = () => {
    if (isSharing) {
      return t.STOP_STREAMING;
    }

    return canShare ? t.SHARE_YOUR_SCREEN : t.ACTIVITY_PANEL_GO_LIVE_TOOLTIP_NO_PERMISSION_IN_VOICE;
  };

  const handleClick = () => {
    if (isSharing) {
      stopSharing();
    } else {
      leaveFullScreen();
      shareScreen();
    }
  };

  return (
    <TrayButton
      label={intl.string(getLabel())}
      icon={icon}
      color={isSharing ? 'green' : undefined}
      isDisabled={!canShare}
      onClick={handleClick}
      menu={isSharing ? { render: (props) => <ManageStreamsMenu {...props} channelId={channel.id} /> } : undefined}
      {...hoverProps}
    />
  );
};
