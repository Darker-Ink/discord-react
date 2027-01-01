import { ClientGuildFeature, GuildFeature, hasGuildFeature, Permissions, type Guild } from '@discord/core';
import { navigate } from 'wouter/use-browser-location';
import { getChannelPath } from '@/shared/lib/routes';

/** Takes the place of the channel in the address. */
export const MEMBERS_PAGE = 'member-safety';

/** Who can do something about a raid. */
export const MODERATOR_PERMISSIONS = [
  Permissions.Administrator,
  Permissions.ManageGuild,
  Permissions.BanMembers,
  Permissions.KickMembers,
  Permissions.ModerateMembers,
];

/** Any of these lets someone look through the members. */
export const MEMBERS_PERMISSIONS = [...MODERATOR_PERMISSIONS, Permissions.ManageRoles, Permissions.ManageNicknames];

/** Whether the server has the page in its channel list. The others only have the one in the settings. */
export const hasMembersPage = (guild: Guild) => {
  return hasGuildFeature(guild, GuildFeature.Community) || hasGuildFeature(guild, ClientGuildFeature.MembersPage);
};

export const openMembers = (guildId: string) => navigate(getChannelPath(guildId, MEMBERS_PAGE));
