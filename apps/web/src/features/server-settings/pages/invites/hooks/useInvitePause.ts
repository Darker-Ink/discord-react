import { getIncidents, GuildFeature, hasGuildFeature, Permissions, type Guild } from '@discord/core';
import { openSecurityActions } from '@/features/guilds';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';

/** Whether nobody can join the server with an invite at the moment, and how to change that. */
export const useInvitePause = (guild: Guild) => {
  const canPause = useGuildPermissions(guild.id).can(Permissions.ManageGuild);
  const isPausedForGood = hasGuildFeature(guild, GuildFeature.InvitesDisabled);

  return {
    canPause,
    isPaused: isPausedForGood || !!getIncidents(guild)?.invitesPausedUntil,

    openPause: () => openSecurityActions(guild),
  };
};
