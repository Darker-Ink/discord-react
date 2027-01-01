import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup } from 'discord-mana';
import { useDeviceItem } from '@/features/voice/hooks/useDeviceItem';
import { renderCameraPreviewItem } from '@/features/voice/lib/renderCameraPreviewItem';
import { renderSettingsItem } from '@/features/voice/lib/renderSettingsItem';
import { useClientStore } from '@/shared/hooks/useClientStore';

export const CameraMenu = ({ onClose }: { onClose: () => void }) => {
  const isOn = useClientStore('ownVoice', ({ selfVideo }) => selfVideo);
  const devices = useDeviceItem('camera');

  return (
    <Menu
      navId="video-device-context"
      variant="fixed"
      aria-label={intl.string(t.FORM_LABEL_VIDEO_DEVICE)}
      onClose={onClose}
    >
      <MenuGroup>{devices}</MenuGroup>

      <MenuGroup>
        {renderCameraPreviewItem(isOn)}
        {renderSettingsItem('video-settings', intl.string(t.VIDEO_SETTINGS))}
      </MenuGroup>
    </Menu>
  );
};
