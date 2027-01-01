import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { CameraMenu, useCamera } from '@/features/voice';
import { useToggleIcon } from '@/shared/hooks/useAnimatedIcon';
import { CAMERA } from '@/shared/lib/iconAnimations';
import { TrayButton } from './TrayButton';

interface CameraButtonProps {
  channel: Channel;

  /** Whether others could see the user here. */
  canShare: boolean;
}

/** Turns the user's camera on and off. */
export const CameraButton = ({ channel, canShare }: CameraButtonProps) => {
  const { isOn, isUnavailable, isDisabled, label, toggle } = useCamera(channel, canShare);
  const { icon, hoverProps } = useToggleIcon(CAMERA, isOn);

  const menu = {
    label: intl.string(t.MORE_CAMERA_OPTIONS),
    align: 'right' as const,
    render: (props: { onClose: () => void }) => <CameraMenu {...props} />,
  };

  return (
    <TrayButton
      label={label}
      icon={icon}
      color={isOn ? 'green' : undefined}
      isDisabled={isDisabled}
      isUnavailable={isUnavailable}
      onClick={toggle}
      menu={isUnavailable ? undefined : menu}
      {...hoverProps}
    />
  );
};
