import { Permissions, type Channel } from '@discord/core';
import { ChannelType } from 'discord-api-types/v10';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { getPermissions } from '@/shared/lib/getPermissions';

const TYPES: ReadonlySet<ChannelType> = new Set([
  ChannelType.GuildText,
  ChannelType.GuildVoice,
  ChannelType.GuildAnnouncement,
  ChannelType.GuildForum,
]);

const ACCESS = Permissions.ViewChannel | Permissions.SendMessages;

/** Whether a channel names this role, and the user can write in it. */
const isOpenedBy = ({ id, type, permission_overwrites: overwrites }: Channel, roleId: string) => {
  const overwrite = overwrites?.find((entry) => entry.id === roleId);

  return (
    TYPES.has(type) &&
    overwrite !== undefined &&
    (BigInt(overwrite.deny) & ACCESS) === 0n &&
    getPermissions(id).can(ACCESS)
  );
};

/** What a linked role is good for. */
export const useRoleChannels = (guildId: string, roleId: string) => {
  return useClientStore('channels', ({ channels }) => {
    return Object.values(channels).filter((channel) => channel.guild_id === guildId && isOpenedBy(channel, roleId));
  });
};
