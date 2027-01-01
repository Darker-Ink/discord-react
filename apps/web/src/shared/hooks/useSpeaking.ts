import { isSpeaking } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** Whether others can hear someone right now. */
export const useSpeaking = (userId: string) => useClientStore('speaking', (speaking) => isSpeaking(speaking, userId));
