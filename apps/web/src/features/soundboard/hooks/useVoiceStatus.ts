import { SpeakingStates, type SpeakingState } from 'discord-mana';
import { useSpeaking } from '@/shared/hooks/useSpeaking';
import { useIsPlayingSound } from './usePlaying';

/** For the ring around someone in a call: whether they can be heard, or play a sound. */
export const useVoiceStatus = (userId: string): SpeakingState | null => {
  const isSpeaking = useSpeaking(userId);
  const isPlaying = useIsPlayingSound(userId);

  if (isPlaying) {
    return SpeakingStates.PLAYING_SOUNDBOARD;
  }

  return isSpeaking ? SpeakingStates.SPEAKING : null;
};
