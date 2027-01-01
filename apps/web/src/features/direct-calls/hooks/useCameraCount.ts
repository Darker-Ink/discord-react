import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** How many cameras there are. Browsers tell that before the user allows them. */
export const useCameraCount = () => {
  useEffect(() => {
    void client.voice.loadDevices();
  }, []);

  return useClientStore('voiceSettings', ({ devices }) => devices.filter(({ kind }) => kind === 'camera').length);
};
