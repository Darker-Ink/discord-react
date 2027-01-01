import { compareRoles } from '@core/permissions';
import { isEqual } from '@core/lib';
import type { Guild, Member, Role } from '@core/types';

/** The roles that decide how someone looks in a server. Each is the highest one that fits. */
export interface MemberRoles {
  /** With a color, for the name. */
  color?: Role;

  /** With its own group in the member list. */
  hoist?: Role;

  /** With an icon, for next to the name. */
  icon?: Role;
}

const calculate = ({ id: guildId, roles }: Guild, roleIds: string[]): MemberRoles => {
  const sorted = roleIds.flatMap((id) => roles[id] ?? []).sort((a, b) => compareRoles(guildId, a, b));

  return {
    color: sorted.find(({ color }) => color > 0),
    hoist: sorted.find(({ hoist }) => hoist),
    icon: sorted.find(({ icon, unicode_emoji: emoji }) => icon || emoji),
  };
};

const NO_ROLES: string[] = [];

/** Lists ask for every row. The ids stay the same array until someone's roles change, so they're the key. */
const cache = new WeakMap<string[], { guildRoles: Guild['roles']; result: MemberRoles }>();

/** Stays the same object until one of these roles changes. */
export const getMemberRoles = (guild: Guild, member: Member | undefined): MemberRoles => {
  const roleIds = member?.roles ?? NO_ROLES;
  const cached = cache.get(roleIds);

  if (cached?.guildRoles === guild.roles) {
    return cached.result;
  }

  const calculated = calculate(guild, roleIds);
  const result = cached && isEqual(cached.result, calculated) ? cached.result : calculated;

  cache.set(roleIds, { guildRoles: guild.roles, result });

  return result;
};
