import { intl, t } from '@discord-react/intl';
import { loadSettingsAnimation, LottieIcon, type LottieIconHandle } from 'discord-mana';
import { useRef } from 'react';

import { openSettings } from '@/features/settings';
import { PanelButton } from './PanelButton';

const MARKERS = { hover: { name: 'hover', start: 0, duration: 66 } };

export const SettingsButton = () => {
  const iconRef = useRef<LottieIconHandle>(null);

  return (
    <PanelButton
      label={intl.string(t.USER_SETTINGS)}
      onClick={() => openSettings()}
      onMouseEnter={() => iconRef.current?.play('hover')}
      onMouseLeave={() => iconRef.current?.stopIfPlaying('hover')}
    >
      <LottieIcon ref={iconRef} animationData={loadSettingsAnimation} markers={MARKERS} />
    </PanelButton>
  );
};
