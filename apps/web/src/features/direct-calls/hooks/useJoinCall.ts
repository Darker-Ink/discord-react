import type { Message } from '@discord/core';
import { joinCall } from '@/features/direct-calls/lib/startCall';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** Joins the call that a message is about. Undefined when it's over, or the user is in it. */
export const useJoinCall = ({ id, channel_id: channelId }: Message) => {
  const isActive = useClientStore('calls', ({ calls }) => {
    const call = calls[channelId];

    return call !== undefined && call.messageId === id && !call.isUnavailable;
  });

  const isJoined = useClientStore('ownVoice', (voice) => voice.channelId === channelId);

  return isActive && !isJoined ? joinCall : undefined;
};
