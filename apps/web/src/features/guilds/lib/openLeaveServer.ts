import { guildModals } from '@/features/guilds/modals';
import { getGuild } from '@/shared/lib/guildData';

export const openLeaveServer = (guildId: string) => {
  const guild = getGuild(guildId);

  if (guild) {
    void guildModals.leaveGuild.open({ guild });
  }
};
