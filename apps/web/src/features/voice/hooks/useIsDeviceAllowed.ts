import { useClientStore } from '@/shared/hooks/useClientStore';
import type { DeviceKind } from './useDevices';

/** Browsers only tell the names of microphones and cameras once the user allowed them. */
export const useIsDeviceAllowed = (kind: DeviceKind) => {
  return useClientStore('voiceSettings', ({ devices }) => {
    return devices.some((device) => device.kind === kind && device.name !== '');
  });
};
