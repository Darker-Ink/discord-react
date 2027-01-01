import { intl, t } from '@discord-react/intl';
import { OverwriteType, PermissionFlagsBits, type APIRole } from 'discord-api-types/v10';
import { getDisplayName, getUserTag, type Person } from '@/shared/lib/names';

export type PickableRole = Pick<APIRole, 'id' | 'name' | 'color' | 'colors' | 'permissions'>;

interface PickableItem {
  id: string;

  /** Shown as picked already, like a role that can do everything that's being given. */
  isLocked?: boolean;
}

export type MemberItem = PickableItem & { type: OverwriteType.Member; user: Person };

export type RoleItem = PickableItem & {
  type: OverwriteType.Role;
  role: PickableRole;

  /** Only a line of text in place of a role. */
  isPlaceholder?: boolean;
};

export type MemberOrRole = MemberItem | RoleItem;

interface AudienceOptions {
  guild: { id: string; owner_id: string };

  /** From the highest to the lowest. */
  roles: PickableRole[];

  members: Person[];

  /** What the picked ones get. Roles that have it all are shown, but can't be picked. */
  permissions?: bigint;

  /** The one making a new channel, who has access anyway. */
  creatorId?: string;
}

const createNoRolesItem = (): RoleItem => ({
  id: 'no-roles',
  type: OverwriteType.Role,

  role: {
    id: 'no-roles',
    name: intl.string(t.PRIVATE_CHANNEL_ADD_MEMBERS_MODAL_NO_ROLES),
    color: 0,
    colors: { primary_color: 0, secondary_color: null, tertiary_color: null },
    permissions: '0',
  },

  isLocked: true,
  isPlaceholder: true,
});

const hasPermissions = (role: PickableRole, permissions: bigint) => {
  return (BigInt(role.permissions) & permissions) === permissions;
};

/** Leaves out who can do everything anyway: admins and the owner. */
export const createAudience = ({ guild, roles, members, permissions, creatorId }: AudienceOptions) => {
  const roleItems = roles
    .filter((role) => role.id !== guild.id && !hasPermissions(role, PermissionFlagsBits.Administrator))
    .map((role): RoleItem => {
      const isLocked = permissions !== undefined && hasPermissions(role, permissions);

      return { id: role.id, type: OverwriteType.Role, role, isLocked };
    });

  const memberItems = members
    .filter((user) => user.id !== guild.owner_id && user.id !== creatorId)
    .map((user): MemberItem => ({ id: user.id, type: OverwriteType.Member, user }))
    .sort((a, b) => getDisplayName(a.user).toLowerCase().localeCompare(getDisplayName(b.user).toLowerCase()));

  const isWithoutRoles = permissions === undefined && roles.every((role) => role.id === guild.id);

  return { roles: isWithoutRoles ? [createNoRolesItem()] : roleItems, members: memberItems };
};

export type Audience = ReturnType<typeof createAudience>;

/** Searching for @someone leaves the roles out. */
export const searchAudience = ({ roles, members }: Audience, query: string): Audience => {
  const isAboutMembers = query.startsWith('@');
  const search = query.trim().replace(/^@/, '').toLowerCase();
  const matches = (text: string) => text.toLowerCase().includes(search);

  return {
    roles: isAboutMembers
      ? []
      : roles.filter(({ role, isPlaceholder }) => (isPlaceholder ? search === '' : matches(role.name))),
    members: members.filter(({ user }) => matches(getDisplayName(user)) || matches(getUserTag(user))),
  };
};
