import { ME } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

export type CallMode = 'voice' | 'video';

/** What's going on in a DM or group. */
export interface CallState {
  /** There's a call that can be joined. */
  isActive: boolean;

  /** There's one, but its server is down. */
  isUnavailable: boolean;

  /** This device is in it. */
  isJoined: boolean;

  /** Someone calls the user. */
  isIncoming: boolean;

  /** `video` once someone in it shares their camera or screen. */
  mode: CallMode;

  isStreaming: boolean;
}

export const useCallState = (channelId: string): CallState => {
  const call = useClientStore('calls', ({ calls }) => calls[channelId]);
  const isJoined = useClientStore('ownVoice', (voice) => voice.channelId === channelId);
  const isIncoming = useClientStore('incomingCalls', ({ channelIds }) => channelIds.includes(channelId));

  const { hasVideo, isStreaming } = useClientStore('voiceStates', ({ voiceStates }) => {
    const people = Object.values(voiceStates[ME] ?? {}).filter((person) => person.channel_id === channelId);

    return {
      hasVideo: people.some((person) => person.self_video),
      isStreaming: people.some((person) => person.self_stream),
    };
  });

  return {
    isActive: call !== undefined && !call.isUnavailable,
    isUnavailable: call?.isUnavailable === true,
    isJoined,
    isIncoming,
    mode: hasVideo || isStreaming ? 'video' : 'voice',
    isStreaming,
  };
};
