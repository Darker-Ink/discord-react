import { isThread, Permissions, type Channel } from '@discord/core';
import { usePermissions } from '@/shared/hooks/usePermissions';

/** Whether the user can write in a server's channel. Everyone can in direct messages. */
export const useCanSend = (channel: Channel) => {
  const { can } = usePermissions(channel.id);

  if (!isThread(channel)) {
    return can(Permissions.SendMessages);
  }

  return can(Permissions.SendMessagesInThreads) && (!channel.thread_metadata?.locked || can(Permissions.ManageThreads));
};
