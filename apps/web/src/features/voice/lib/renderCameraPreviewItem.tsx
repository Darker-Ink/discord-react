import { intl, t } from '@discord/i18n';
import { EyeIcon, MenuItem } from 'discord-mana';
import { voiceModals } from '@/features/voice/modals';

/** Shows the user what others would see, while their camera is still off. */
export const renderCameraPreviewItem = (isCameraOn: boolean) =>
  !isCameraOn && (
    <MenuItem
      id="camera-preview"
      label={intl.string(t.CAMERA_PREVIEW_MENU_ITEM)}
      icon={EyeIcon}
      action={() => void voiceModals.cameraPreview.open()}
    />
  );
