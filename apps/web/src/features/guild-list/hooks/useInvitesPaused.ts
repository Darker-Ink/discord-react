import { getIncidents, GuildFeature, hasGuildFeature, Permissions, type Guild } from '@discord/core';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';

/** Whether nobody can join the server at the moment. Only who can change that sees it. */
export const useInvitesPaused = (guild: Guild | undefined) => {
  const { can } = useGuildPermissions(guild?.id ?? '');

  return (
    guild !== undefined &&
    can(Permissions.ManageGuild) &&
    (hasGuildFeature(guild, GuildFeature.InvitesDisabled) || Boolean(getIncidents(guild)?.invitesPausedUntil))
  );
};
