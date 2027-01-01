import type { VoiceSettings } from '@core/types';
import { CAMERA_FORMAT } from './videoQuality';

export const getCameraConstraints = ({ cameraDeviceId }: VoiceSettings): MediaTrackConstraints => ({
  width: CAMERA_FORMAT.width,
  ...(cameraDeviceId !== null && { deviceId: cameraDeviceId }),
});
