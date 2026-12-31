import { Permissions, type Channel } from '@discord-react/core';
import { useCanSend } from '@/shared/hooks/useCanSend';
import { usePermissions } from '@/shared/hooks/usePermissions';

export const useCanUpload = (channel: Channel) => {
  const canSend = useCanSend(channel);
  const { can } = usePermissions(channel.id);

  return canSend && can(Permissions.AttachFiles);
};
