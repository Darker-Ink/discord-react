import { isThread, Permissions, type Channel } from '@discord-react/core';
import { usePermissions } from '@/shared/hooks/usePermissions';

/** Whether the user can write in a server's channel. Everyone can in direct messages. */
export const useCanSend = (channel: Channel) => {
  const { can } = usePermissions(channel.id);

  if (!isThread(channel)) {
    return can(Permissions.SendMessages);
  }

  const isLocked = channel.thread_metadata?.locked && channel.thread_metadata.archived;

  return can(Permissions.SendMessagesInThreads) && (!isLocked || can(Permissions.ManageThreads));
};
