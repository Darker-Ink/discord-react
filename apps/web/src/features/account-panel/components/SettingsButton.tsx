import { intl, t } from '@discord-react/intl';
import { loadSettingsAnimation, LottieIcon, type LottieIconHandle } from 'discord-mana';
import { useRef } from 'react';
import { useLocation } from 'wouter';
import { SETTINGS_PATH } from '@/shared/lib/routes';
import { PanelButton } from './PanelButton';

const MARKERS = { hover: { name: 'hover', start: 0, duration: 66 } };

export const SettingsButton = () => {
  const iconRef = useRef<LottieIconHandle>(null);
  const [, navigate] = useLocation();

  return (
    <PanelButton
      label={intl.string(t.USER_SETTINGS)}
      onClick={() => navigate(SETTINGS_PATH)}
      onMouseEnter={() => iconRef.current?.play('hover')}
      onMouseLeave={() => iconRef.current?.stopIfPlaying('hover')}
    >
      <LottieIcon ref={iconRef} animationData={loadSettingsAnimation} markers={MARKERS} />
    </PanelButton>
  );
};
