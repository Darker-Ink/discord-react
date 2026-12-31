import { Permissions, type Channel } from '@discord-react/core';
import { useCurrentUser, useMember } from '@/shared/hooks/useEntities';
import { useNow } from '@/shared/hooks/useNow';
import { usePermissions } from '@/shared/hooks/usePermissions';

/** When the user's timeout in the channel's server ends. Null when they aren't timed out. */
export const useTimeoutEnd = (channel: Channel | undefined) => {
  const member = useMember(channel?.guild_id, useCurrentUser()?.id);
  const isAdministrator = usePermissions(channel?.id).can(Permissions.Administrator);
  const end = Date.parse(member?.communication_disabled_until ?? '') || 0;
  const now = useNow(end);

  return now < end && !isAdministrator ? end : null;
};
