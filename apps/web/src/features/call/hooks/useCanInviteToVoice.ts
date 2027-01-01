import { Permissions, type Channel } from '@discord/core';
import { useGuild } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';

/** Whether someone else could join the user in a voice channel, and the user can ask them to. */
export const useCanInviteToVoice = ({ id, guild_id: guildId, user_limit: limit = 0 }: Channel) => {
  const guild = useGuild(guildId);
  const { can } = usePermissions(id);

  return guild !== undefined && guild.afk_channel_id !== id && limit !== 1 && can(Permissions.CreateInstantInvite);
};
