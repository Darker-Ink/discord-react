import { getSortedRoles, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { accessibility } from '@discord/settings';
import {
  Menu,
  MenuCheckboxItem,
  MenuControlItem,
  MenuGroup,
  MenuSearchControl,
  MenuSeparator,
  RoleCircle,
  RoleDot,
} from 'discord-mana';
import { useState } from 'react';
import { useMemberSearch } from '@/features/members/hooks/useMemberSearch';
import { client } from '@/shared/lib/client';
import { getRoleDot } from '@/shared/lib/getRoleDot';
import { isFuzzyMatch } from '@/shared/lib/isFuzzyMatch';

/** Everyone in the table has all of the picked roles. */
export const RolesFilterMenu = ({ guild, onClose }: { guild: Guild; onClose: () => void }) => {
  const { roleIds } = useMemberSearch(guild.id).filters;
  const roleStyle = accessibility.use('roleStyle');
  const [query, setQuery] = useState('');
  const placeholder = intl.string(t.MEMBERS_TABLE_ROLE_SELECTION_PLACEHOLDER);
  const roles = getSortedRoles(guild).filter(({ id, name }) => id !== guild.id && isFuzzyMatch(query, name));

  const toggle = (roleId: string) => {
    void client.memberSearch.setFilters(guild.id, {
      roleIds: roleIds.includes(roleId) ? roleIds.filter((id) => id !== roleId) : [...roleIds, roleId],
    });
  };

  return (
    <Menu navId="member-safety-roles" aria-label={placeholder} onClose={onClose} onSelect={undefined}>
      <MenuGroup>
        <MenuControlItem
          id="members-table-role-search"
          control={(props, ref) => (
            <MenuSearchControl {...props} ref={ref} query={query} onChange={setQuery} placeholder={placeholder} />
          )}
        />

        <MenuSeparator />

        {roles.map((role) => (
          <MenuCheckboxItem
            key={role.id}
            id={`role-${role.id}`}
            label={role.name}
            leadingAccessory={getRoleDot(role, roleStyle === 'dot' ? RoleDot : RoleCircle)}
            checked={roleIds.includes(role.id)}
            action={() => toggle(role.id)}
          />
        ))}
      </MenuGroup>
    </Menu>
  );
};
