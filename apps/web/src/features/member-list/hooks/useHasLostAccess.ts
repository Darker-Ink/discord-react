import { canViewChannel, isThread } from '@discord-react/core';
import { useChannel, useGuild, useMember } from '@/shared/hooks/useEntities';

/** People stay in a thread when they can't see its channel anymore. */
export const useHasLostAccess = (channelId: string, userId: string) => {
  const thread = useChannel(channelId);
  const parent = useChannel(thread?.parent_id);
  const guild = useGuild(thread?.guild_id);
  const member = useMember(guild?.id, userId);

  return Boolean(thread && isThread(thread) && guild && parent && !canViewChannel(guild, parent, member, userId));
};
