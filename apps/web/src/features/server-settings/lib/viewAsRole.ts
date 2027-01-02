import {
  getGuildPermissions,
  getHighestRole,
  isAboveRole,
  isTextBased,
  isVocal,
  Permissions,
  type Guild,
  type Role,
} from '@discord/core';
import { navigate } from 'wouter/use-browser-location';
import { closeLayer } from '@/features/settings';
import { client } from '@/shared/lib/client';
import { getChannelPath, getOpenChannelId, getOpenGuildId } from '@/shared/lib/routes';
import { openServerSettings } from './openServerSettings';

const NEEDED = Permissions.ManageGuild | Permissions.ManageRoles;

const canView = (guildId: string, role: Role, highest: Role | undefined) => {
  return client.permissions.canManageRole(guildId, role) || role.id === highest?.id;
};

export const canViewAsRole = (guild: Guild, role: Role) => {
  const { member } = client.permissions.getViewer(guild.id);

  return client.permissions.canInGuild(guild.id, NEEDED) && canView(guild.id, role, getHighestRole(guild, member));
};

/** The same as what the user can do without the roles they look through at the moment. */
const getOwnViewer = (guild: Guild) => {
  const userId = client.stores.currentUser.getState().user?.id ?? '';

  return { userId, member: client.stores.members.getState().members[guild.id]?.[userId] };
};

export const canPickViewedRoles = (guild: Guild) => {
  const { userId, member } = getOwnViewer(guild);

  return (getGuildPermissions(guild, member, userId) & NEEDED) === NEEDED;
};

/** Whether the user can look through the role while they already look through others. */
export const canPickViewedRole = (guild: Guild, role: Role) => {
  const { userId, member } = getOwnViewer(guild);

  return isAboveRole(guild, userId, member, role) || getHighestRole(guild, member)?.id === role.id;
};

/** Goes to another channel when the open one is hidden from the roles. */
const leaveHiddenChannel = (guildId: string) => {
  const { channels } = client.stores.channels.getState();
  const channel = channels[getOpenChannelId() ?? ''];

  if (getOpenGuildId() !== guildId || (channel && client.permissions.canView(channel))) {
    return;
  }

  const hasOther = Object.values(channels).some((other) => {
    return other.guild_id === guildId && isTextBased(other) && !isVocal(other) && client.permissions.canView(other);
  });

  // That opens the first one.
  if (hasOther) {
    navigate(getChannelPath(guildId));
  }
};

export const changeViewedRoles = (guildId: string, roleIds: string[]) => {
  client.views.viewAsRoles(guildId, roleIds);
  leaveHiddenChannel(guildId);
};

/** From the settings, which it closes. */
export const viewAsRole = (guildId: string, role: Role) => {
  closeLayer();
  changeViewedRoles(guildId, [role.id]);
};

export const stopViewing = (guildId: string) => {
  const isNewMember = client.stores.viewedRoles.getState().newMembers[guildId];

  client.views.viewAsRoles(guildId, null);

  // The questions or the guide that it showed may not be there for the user.
  if (isNewMember && getOpenGuildId() === guildId) {
    navigate(getChannelPath(guildId));
  }
};

/** To where it was started. */
export const goBackToSettings = (guildId: string) => {
  const isNewMember = client.stores.viewedRoles.getState().newMembers[guildId];

  stopViewing(guildId);
  openServerSettings(guildId, isNewMember ? 'onboarding' : 'roles');
};
