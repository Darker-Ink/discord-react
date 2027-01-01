import { intl, t } from '@discord/i18n';
import { FullscreenEnterIcon, FullscreenExitIcon } from 'discord-mana';
import { useFullScreen } from '@/shared/hooks/useFullScreen';
import { CallButton } from './CallButton';

export const FullScreenButton = () => {
  const { isFullScreen, toggleFullScreen } = useFullScreen();

  return (
    <CallButton
      label={intl.string(isFullScreen ? t.EXIT_FULL_SCREEN : t.FULL_SCREEN)}
      Icon={isFullScreen ? FullscreenExitIcon : FullscreenEnterIcon}
      onClick={toggleFullScreen}
    />
  );
};
