import { isSelfMuted } from '@discord/core';
import { client } from '@/shared/lib/client';
import { useClientStore } from './useClientStore';

/** Whether the user muted themselves, or the browser didn't let the app use their microphone yet. */
export const useIsSelfMuted = () => {
  useClientStore('ownVoice', (voice) => voice);
  useClientStore('voiceSettings', ({ isMicrophoneReady }) => isMicrophoneReady);

  return isSelfMuted(client.stores);
};
