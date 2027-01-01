import { getErrorMessage, isEqual, type Guild, type Role } from '@discord/core';
import { client } from '@/shared/lib/client';
import { saveRoleLinks } from './roleLinks';
import { getMoves, resetRoles, rolesDraft, toRoleValues, type RoleValues } from './rolesDraft';

/** An icon that didn't change is left out, because it's only sent as an image. */
export const toRoleBody = ({ icon, ...values }: RoleValues) => ({
  ...values,
  icon: icon === null || icon?.startsWith('data:') ? icon : undefined,
});

type RoleLinkChanges = Parameters<typeof saveRoleLinks>[1];

const isChanged = (guild: Guild, role: Role) => {
  const saved = guild.roles[role.id];

  return saved !== undefined && !isEqual(toRoleValues(saved), toRoleValues(role));
};

/** `roles` are all of them with their changes, in their new order. */
export const saveRoles = async (guild: Guild, roles: Role[], hasNewOrder: boolean, links: RoleLinkChanges) => {
  await rolesDraft.save(async () => {
    const moves = hasNewOrder ? getMoves(guild, roles) : [];

    if (moves.length > 0) {
      await client.roles.move(guild.id, moves);
    }

    // One without a name is refused. It goes first, so that nothing else is saved then.
    const changed = roles
      .filter((role) => isChanged(guild, role))
      .sort((a, b) => Number(!!a.name.trim()) - Number(!!b.name.trim()));

    for (const role of changed) {
      await client.roles.update(guild.id, role.id, toRoleBody(toRoleValues(role)));
    }

    await saveRoleLinks(guild.id, links);
    resetRoles();
  });
};

export const getSaveError = (error: unknown) => getErrorMessage(error) ?? undefined;
