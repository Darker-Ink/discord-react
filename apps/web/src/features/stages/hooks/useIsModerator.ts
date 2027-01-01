import { isStageModerator, type Channel } from '@discord/core';
import { useGuild, useMember } from '@/shared/hooks/useEntities';

/** Whether someone manages a stage. */
export const useIsModerator = (channel: Channel, userId: string) => {
  const guild = useGuild(channel.guild_id);
  const member = useMember(channel.guild_id, userId);

  return guild !== undefined && isStageModerator(guild, channel, member, userId);
};
