import { GuildFeature, hasGuildFeature, type Guild } from '@discord/core';
import { guildModals } from '@/features/guilds/modals';

/** Pauses invites and direct messages for a while, or changes what's paused. */
export const openSecurityActions = (guild: Guild) => {
  void guildModals.securityActions.open({
    guildId: guild.id,
    incidents: guild.incidents_data,
    areInvitesDisabled: hasGuildFeature(guild, GuildFeature.InvitesDisabled),
  });
};
