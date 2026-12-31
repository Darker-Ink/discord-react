import { getChannelPermissions, isThread } from '@discord-react/core';
import { useMemo } from 'react';
import { useChannel, useCurrentUser, useGuild, useMember } from './useEntities';

const EVERYTHING = ~0n;

/** Checks what the user can do in a channel. Everything is allowed in direct messages. */
export const usePermissions = (channelId: string | null | undefined) => {
  const channel = useChannel(channelId);
  const parent = useChannel(channel?.parent_id);
  const guild = useGuild(channel?.guild_id);
  const userId = useCurrentUser()?.id ?? '';
  const member = useMember(guild?.id, userId);

  return useMemo(() => {
    const source = channel && isThread(channel) ? parent : channel;
    const permissions = guild && source ? getChannelPermissions(guild, source, member, userId) : EVERYTHING;

    return { can: (permission: bigint) => (permissions & permission) === permission };
  }, [channel, parent, guild, member, userId]);
};
