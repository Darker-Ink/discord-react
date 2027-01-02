import { Permissions, type Channel } from '@discord/core';
import { opensChannel } from '@/features/linked-roles/lib/getChannelLinkedRole';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { getPermissions } from '@/shared/lib/getPermissions';

const ACCESS = Permissions.ViewChannel | Permissions.SendMessages;

/** Whether a channel names this role, and the user can write in it. */
const isOpenedBy = (channel: Channel, roleId: string) => {
  return opensChannel(channel, roleId) && getPermissions(channel.id).can(ACCESS);
};

/** What a linked role is good for. */
export const useRoleChannels = (guildId: string, roleId: string) => {
  return useClientStore('channels', ({ channels }) => {
    return Object.values(channels).filter((channel) => channel.guild_id === guildId && isOpenedBy(channel, roleId));
  });
};
