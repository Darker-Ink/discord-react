import { useClientStore } from '@/shared/hooks/useClientStore';

/** Browsers only tell the names of microphones once the user allowed them. */
export const useIsMicrophoneAllowed = () =>
  useClientStore('voiceSettings', ({ devices }) => devices.some(({ kind, name }) => kind === 'input' && name !== ''));
