import { intl, t } from '@discord/i18n';
import { FullscreenEnterIcon, FullscreenExitIcon } from 'discord-mana';
import { toggleFullScreen, useIsFullScreen } from '@/features/call/lib/fullScreen';
import { CallButton } from './CallButton';

export const FullScreenButton = () => {
  const isFullScreen = useIsFullScreen();

  return (
    <CallButton
      label={intl.string(isFullScreen ? t.EXIT_FULL_SCREEN : t.FULL_SCREEN)}
      Icon={isFullScreen ? FullscreenExitIcon : FullscreenEnterIcon}
      onClick={toggleFullScreen}
    />
  );
};
