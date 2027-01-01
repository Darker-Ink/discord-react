import { intl, t } from '@discord/i18n';
import { EyeIcon, Menu, MenuGroup, MenuItem } from 'discord-mana';
import { useDeviceItem } from '@/features/voice/hooks/useDeviceItem';
import { renderSettingsItem } from '@/features/voice/lib/renderSettingsItem';
import { voiceModals } from '@/features/voice/modals';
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
        {!isOn && (
          <MenuItem
            id="camera-preview"
            label={intl.string(t.CAMERA_PREVIEW_MENU_ITEM)}
            icon={EyeIcon}
            action={() => void voiceModals.cameraPreview.open()}
          />
        )}

        {renderSettingsItem('video-settings', intl.string(t.VIDEO_SETTINGS))}
      </MenuGroup>
    </Menu>
  );
};
