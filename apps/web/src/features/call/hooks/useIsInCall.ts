import { useClientStore } from '@/shared/hooks/useClientStore';

/** Whether this device is in the channel or call. */
export const useIsInCall = (channelId: string) => useClientStore('ownVoice', (voice) => voice.channelId === channelId);
