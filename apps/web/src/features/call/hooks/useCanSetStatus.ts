import { Permissions, type Channel } from '@discord/core';
import { usePermissions } from '@/shared/hooks/usePermissions';

/** Whether the user can say what people in a voice channel are up to. */
export const useCanSetStatus = ({ id }: Channel) => {
  return usePermissions(id).can(Permissions.SetVoiceChannelStatus | Permissions.Connect | Permissions.ViewChannel);
};
