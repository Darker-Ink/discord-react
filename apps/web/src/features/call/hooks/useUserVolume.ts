import { getUserVolume, type RtcKind, type UserVolume } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** How loud the user wants someone, or the sound of their screen, to be. */
export const useUserVolume = (userId: string, kind: RtcKind = 'voice'): UserVolume => {
  return useClientStore('userSettings', ({ settings }) => getUserVolume(settings, kind, userId));
};
