import { compareSnowflakes } from '@core/lib';
import type { Guild, Member, Role } from '@core/types';

/** Highest first. @everyone is under all others, and of two with the same position the older one is higher. */
export const compareRoles = (guildId: string, a: Role, b: Role) => {
  if (a.id === guildId || b.id === guildId) {
    return Number(a.id === guildId) - Number(b.id === guildId);
  }

  return b.position - a.position || compareSnowflakes(a.id, b.id);
};

export const getSortedRoles = ({ id, roles }: Guild) => Object.values(roles).sort((a, b) => compareRoles(id, a, b));

/** Undefined for people without a role. */
export const getHighestRole = (guild: Guild, member: Member | undefined): Role | undefined => {
  const roles = (member?.roles ?? []).flatMap((id) => guild.roles[id] ?? []);

  return roles.reduce<Role | undefined>((highest, role) => {
    return highest && compareRoles(guild.id, highest, role) < 0 ? highest : role;
  }, undefined);
};

/** The highest role that has its own group in the member list. */
export const getHoistRole = (guild: Guild, member: Member | undefined) => {
  const hoisted = member?.roles.filter((id) => guild.roles[id]?.hoist) ?? [];

  return member && getHighestRole(guild, { ...member, roles: hoisted });
};

/** Whether someone can change or give a role, as far as the order of roles goes. */
export const isAboveRole = (guild: Guild, userId: string, member: Member | undefined, role: Role | undefined) => {
  if (guild.owner_id === userId) {
    return true;
  }

  const highest = getHighestRole(guild, member);

  return Boolean(highest) && (!role || compareRoles(guild.id, highest!, role) < 0);
};
