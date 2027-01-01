import type { VoiceState } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useIsSelfMuted } from '@/shared/hooks/useIsSelfMuted';
import { useOwnVoiceState } from './useOwnVoiceState';

export interface OwnAudio {
  /** Nobody hears the user, whoever did that. */
  isMuted: boolean;

  isDeafened: boolean;

  /** What others did. */
  state: VoiceState | undefined;
}

/** Whether the user's microphone and sound are off. */
export const useOwnAudio = (): OwnAudio => {
  const state = useOwnVoiceState();
  const isSelfMuted = useIsSelfMuted();
  const selfDeaf = useClientStore('ownVoice', (voice) => voice.selfDeaf);

  return {
    isMuted: isSelfMuted || Boolean(state?.mute || state?.suppress),
    isDeafened: selfDeaf || Boolean(state?.deaf),
    state,
  };
};
