import type { CameraPreview } from '@discord/core';
import { useEffect, useRef } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** Shows what the chosen camera sees in a video element, only for the user. */
export const useCameraPreview = () => {
  const ref = useRef<HTMLVideoElement>(null);
  const cameraId = useClientStore('voiceSettings', ({ settings }) => settings.cameraDeviceId);

  useEffect(() => {
    let preview: CameraPreview | null = null;
    let isGone = false;

    const open = async () => {
      // It stays empty when the user doesn't allow it.
      preview = await client.voice.previewCamera().catch(() => null);

      if (isGone) {
        preview?.stop();
      } else if (ref.current) {
        ref.current.srcObject = preview?.stream ?? null;
      }

      // Their names are only known once the user allowed one.
      if (preview) {
        await client.voice.loadDevices();
      }
    };

    void open();

    return () => {
      isGone = true;
      preview?.stop();
    };
  }, [cameraId]);

  return ref;
};
