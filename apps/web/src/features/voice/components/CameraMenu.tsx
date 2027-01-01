import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup } from 'discord-mana';
import { useDeviceItem } from '@/features/voice/hooks/useDeviceItem';
import { renderSettingsItem } from '@/features/voice/lib/renderSettingsItem';

export const CameraMenu = ({ onClose }: { onClose: () => void }) => {
  const devices = useDeviceItem('camera');

  return (
    <Menu
      navId="video-device-context"
      variant="fixed"
      aria-label={intl.string(t.FORM_LABEL_VIDEO_DEVICE)}
      onClose={onClose}
    >
      <MenuGroup>{devices}</MenuGroup>
      <MenuGroup>{renderSettingsItem('video-settings', intl.string(t.VIDEO_SETTINGS))}</MenuGroup>
    </Menu>
  );
};
