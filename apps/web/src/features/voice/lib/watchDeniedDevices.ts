import { voiceModals } from '@/features/voice/modals';
import { client } from '@/shared/lib/client';

/** Says how to allow the microphone or camera when the browser didn't let the app use it. */
export const startWatchingDeniedDevices = () => {
  client.subscribe('VOICE_CAPTURE_CHANGE', ({ kind, error }) => {
    if (error === 'denied') {
      void (kind === 'camera' ? voiceModals.cameraDenied : voiceModals.microphoneDenied).open();
    }
  });
};
