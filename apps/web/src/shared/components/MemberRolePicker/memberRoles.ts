import { OverwriteType, PermissionFlagsBits, type APIRole } from 'discord-api-types/v10';
import type { Person } from '@/shared/lib/userNames';

export type PickableRole = Pick<APIRole, 'id' | 'name' | 'color' | 'colors' | 'permissions'>;

export type MemberOrRole =
  | { id: string; type: OverwriteType.Member; user: Person }
  | { id: string; type: OverwriteType.Role; role: PickableRole };

const isAdmin = ({ permissions }: PickableRole) => {
  return (BigInt(permissions) & PermissionFlagsBits.Administrator) !== 0n;
};

/** Roles first, then members. Leaves out who already has every permission: admins and the owner. */
export const getPickableMembersAndRoles = (
  guild: { id: string; owner_id: string },
  roles: PickableRole[],
  members: Person[],
): MemberOrRole[] => [
  ...roles
    .filter((role) => role.id !== guild.id && !isAdmin(role))
    .map((role) => ({ id: role.id, type: OverwriteType.Role as const, role })),

  ...members
    .filter((user) => user.id !== guild.owner_id)
    .map((user) => ({ id: user.id, type: OverwriteType.Member as const, user })),
];
