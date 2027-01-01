import { getSortedRoles, type Guild, type Role } from '@discord/core';
import { createDraft } from '@/features/server-settings/lib/draft';
import { roleLinksDraft } from './roleLinks';

/** What can be changed of a role. A new icon is a data URI, the others are hashes. */
export type RoleValues = Pick<
  Role,
  'name' | 'color' | 'colors' | 'hoist' | 'mentionable' | 'permissions' | 'icon' | 'unicode_emoji'
>;

/** By role id. */
export const rolesDraft = createDraft<Record<string, RoleValues>>();

/** The ids of the roles in their new order, highest first. */
export const roleOrderDraft = createDraft<{ order: string[] }>();

export const resetRoles = () => {
  rolesDraft.reset();
  roleOrderDraft.reset();
  roleLinksDraft.reset();
};

export const toRoleValues = (role: Role): RoleValues => ({
  name: role.name,
  color: role.color,
  colors: role.colors,
  hoist: role.hoist,
  mentionable: role.mentionable,
  permissions: role.permissions,
  icon: role.icon,
  unicode_emoji: role.unicode_emoji,
});

export const toSavedValues = ({ roles }: Guild) => {
  return Object.fromEntries(Object.values(roles).map((role) => [role.id, toRoleValues(role)]));
};

/** `role` is the one with the changes so far. */
export const changeRole = (role: Role, changes: Partial<RoleValues>) => {
  rolesDraft.change({ [role.id]: { ...toRoleValues(role), ...changes } });
};

/** Roles that were made since then come after the ones in `order`, and @everyone stays last. */
const getPlace = (guildId: string, order: string[], { id }: Role) => {
  const index = order.indexOf(id);

  if (id === guildId) {
    return order.length + 1;
  }

  return index < 0 ? order.length : index;
};

/** The roles as they'll be once it's saved, highest first. */
export const getEditedRoles = (
  guild: Guild,
  changes: Partial<Record<string, RoleValues>>,
  order?: string[],
): Role[] => {
  const roles = getSortedRoles(guild).map((role) => ({ ...role, ...changes[role.id] }));

  return order ? roles.sort((a, b) => getPlace(guild.id, order, a) - getPlace(guild.id, order, b)) : roles;
};

/** Where roles have to go for this order. Without the ones that are there already. */
export const getMoves = (guild: Guild, roles: Role[]) => {
  return roles
    .map(({ id }, index) => ({ id, position: roles.length - 1 - index }))
    .filter(({ id, position }) => id !== guild.id && guild.roles[id]?.position !== position);
};
