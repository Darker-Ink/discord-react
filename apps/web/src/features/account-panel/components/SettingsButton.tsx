import { intl, t } from '@discord/i18n';
import { openSettings } from '@/features/settings';
import { PanelButton } from '@/shared/components/PanelButton';
import { useHoverIcon } from '@/shared/hooks/useAnimatedIcon';
import { SETTINGS } from '@/shared/lib/iconAnimations';

export const SettingsButton = () => {
  const { icon, hoverProps } = useHoverIcon(SETTINGS);

  return (
    <PanelButton label={intl.string(t.USER_SETTINGS)} onClick={() => openSettings()} {...hoverProps}>
      {icon}
    </PanelButton>
  );
};
