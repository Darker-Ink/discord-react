import type { VoiceState } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useHasTrouble } from '@/shared/hooks/useHasTrouble';
import { useIsSelfMuted } from '@/shared/hooks/useIsSelfMuted';
import { useUserVolume } from '@/shared/hooks/useUserVolume';

/** What the user themselves did to someone in a voice channel, or what this device knows about them. */
export interface LocalVoiceUser {
  isSelf: boolean;

  /** It's the user, but on another device. */
  isOnOtherDevice: boolean;

  isMutedByUser: boolean;
  isSoundboardMuted: boolean;
  isVideoDisabled: boolean;
  hasTrouble: boolean;

  /** What this device sends, if it's the user. Discord's answer takes a moment. */
  selfMute: boolean;

  selfDeaf: boolean;
}

export const useVoiceUser = ({ user_id: userId, session_id: sessionId, ...state }: VoiceState) => {
  const own = useClientStore('ownVoice', (voice) => voice);
  const isOwnMuted = useIsSelfMuted();
  const { isMuted, isSoundboardMuted } = useUserVolume(userId);
  const isVideoDisabled = useClientStore('callVideos', ({ disabledUserIds }) => disabledUserIds.has(userId));
  const hasTrouble = useHasTrouble(state.channel_id, userId);
  const isSelf = userId === own.userId;
  const isOnOtherDevice = isSelf && sessionId !== own.sessionId;
  const isThisDevice = isSelf && !isOnOtherDevice;

  return {
    isSelf,
    isOnOtherDevice,
    isMutedByUser: isMuted && !isSelf,
    isSoundboardMuted: isSoundboardMuted && !isSelf,
    isVideoDisabled: isVideoDisabled && !isSelf,
    hasTrouble,
    selfMute: isThisDevice ? isOwnMuted : state.self_mute,
    selfDeaf: isThisDevice ? own.selfDeaf : state.self_deaf,
  } satisfies LocalVoiceUser;
};
