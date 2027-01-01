import type { Guild, Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { client } from '@/shared/lib/client';
import { getMoves, roleOrderDraft, toRoleValues } from './rolesDraft';
import { toRoleBody } from './saveRoles';

const getCopyName = (name: string, roles: Role[]) => {
  const names = new Set(roles.map((role) => role.name));
  let copy = name;

  do {
    copy = intl.formatToPlainString(t.DUPLICATE_ROLE_NAME, { name: copy });
  } while (names.has(copy));

  return copy;
};

/** Makes a copy right under the role, with the changes that aren't saved yet. `roles` are in their order. */
export const duplicateRole = async (guild: Guild, role: Role, roles: Role[]) => {
  const { name: _name, ...values } = toRoleValues(role);
  const name = getCopyName(role.name, roles);
  const { color, colors, permissions } = values;
  const copy = await client.roles.create(guild.id, { name, color, colors, permissions });

  await client.roles.update(guild.id, copy.id, toRoleBody({ ...values, name }));

  const moves = getMoves(
    guild,
    roles.flatMap((other) => (other.id === role.id ? [other, copy] : other)),
  );

  // That saves the new order of the other ones too.
  await client.roles.move(guild.id, moves);
  roleOrderDraft.reset();

  // Discord sends null for linked roles.
  if (role.tags?.guild_connections === null) {
    await client.roles.setRequirements(guild.id, copy.id, await client.roles.getRequirements(guild.id, role.id));
  }

  return copy;
};
