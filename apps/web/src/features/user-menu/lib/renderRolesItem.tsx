import { getSortedRoles, Permissions, type Guild, type Member, type Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  DEFAULT_ROLE_COLOR_STRING,
  getRoleColorString,
  getRoleColorStrings,
  MenuCheckboxItem,
  MenuItem,
  RoleCircle,
} from 'discord-mana';
import { updateMember } from '@/features/moderation';
import { client } from '@/shared/lib/client';

const getDot = (role: Role) => ({
  type: 'roleDot' as const,
  element: (
    <RoleCircle color={getRoleColorString(role) ?? DEFAULT_ROLE_COLOR_STRING} colors={getRoleColorStrings(role)} />
  ),
});

/** The item with someone's roles, to change them when the user can. Menus read their children, so it's a function. */
export const renderRolesItem = (guild: Guild, member: Member) => {
  // The @everyone role has the server's id.
  const roles = getSortedRoles(guild).filter(({ id }) => id !== guild.id);

  const hasRole = ({ id }: Role) => member.roles.includes(id);
  const canGive = (role: Role) => !role.managed && client.permissions.canManageRole(guild.id, role);

  const toggle = (role: Role) => {
    const next = hasRole(role) ? member.roles.filter((id) => id !== role.id) : [...member.roles, role.id];

    void updateMember(guild.id, member.user_id, { roles: next });
  };

  const items = client.permissions.canInGuild(guild.id, Permissions.ManageRoles)
    ? roles
        .filter((role) => hasRole(role) || canGive(role))
        .map((role) => (
          <MenuCheckboxItem
            key={role.id}
            id={role.id}
            label={role.name}
            leadingAccessory={getDot(role)}
            checked={hasRole(role)}
            disabled={!canGive(role)}
            action={() => toggle(role)}
          />
        ))
    : roles
        .filter(hasRole)
        .map((role) => <MenuItem key={role.id} id={role.id} label={role.name} leadingAccessory={getDot(role)} />);

  return (
    items.length > 0 && (
      <MenuItem id="roles" label={intl.formatToPlainString(t.ROLES_LIST, { numRoles: items.length })}>
        {items}
      </MenuItem>
    )
  );
};
