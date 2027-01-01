import type { VoiceState } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** What Discord knows about the user in the server channel that this device is in. */
export const useOwnVoiceState = (): VoiceState | undefined => {
  const { guildId, userId } = useClientStore('ownVoice', (voice) => voice);

  return useClientStore('voiceStates', ({ voiceStates }) => voiceStates[guildId ?? '']?.[userId ?? '']);
};
