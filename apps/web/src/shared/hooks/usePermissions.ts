import { useMemo } from 'react';
import { getPermissions } from '@/shared/lib/getPermissions';
import { useAccess } from './useAccess';
import { useChannel } from './useEntities';

/** Checks what the user can do in a channel or thread. Everything is allowed in direct messages. */
export const usePermissions = (channelId: string | null | undefined) => {
  const channel = useChannel(channelId);
  const parent = useChannel(channel?.parent_id);
  const access = useAccess(channel?.guild_id);

  // eslint-disable-next-line react-hooks/exhaustive-deps -- the others are only reasons to look everything up again.
  return useMemo(() => getPermissions(channelId), [channelId, channel, parent, access]);
};
