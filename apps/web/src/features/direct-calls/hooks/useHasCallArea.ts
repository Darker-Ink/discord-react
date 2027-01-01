import { isPrivateChannel, type Channel } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** Whether a DM or group shows its call over the messages: someone is in it, or called. */
export const useHasCallArea = (channel: Channel) =>
  useClientStore('callParticipants', ({ calls }) => {
    const people = calls[channel.id]?.participants ?? [];

    return isPrivateChannel(channel) && people.some(({ kind }) => kind !== 'activity');
  });
