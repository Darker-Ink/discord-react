import { useClientStore } from '@/shared/hooks/useClientStore';

/** The screen that the user shares from this device. */
export const useOwnStream = () => {
  const userId = useClientStore('ownVoice', (voice) => voice.userId);

  return useClientStore('streams', ({ streams }) => Object.values(streams).find(({ ownerId }) => ownerId === userId));
};
