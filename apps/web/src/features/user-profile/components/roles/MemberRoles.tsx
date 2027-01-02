import { isLinkedRole, leaveLinkedRole } from '@/features/linked-roles';
import { Permissions, type Guild, type Member, type Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { IdIcon, Menu, MenuItem, UserProfileRoleList } from 'discord-mana';
import { useState } from 'react';
import { takeRole } from '@/features/user-profile/lib/memberRoles';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { client } from '@/shared/lib/client';
import { AddRoleButton } from './AddRoleButton';

interface MemberRolesProps {
  guild: Guild;
  member: Member;

  /** Shows two lines of roles, and the others after a click on their count. */
  isCollapsible?: boolean;
}

/** Someone's roles, with what the user can change of them. */
export const MemberRoles = ({ guild, member, isCollapsible }: MemberRolesProps) => {
  const isOwn = useCurrentUser()?.id === member.user_id;
  const isDeveloper = useDeveloperMode();
  const canManage = useGuildPermissions(guild.id).can(Permissions.ManageRoles);
  const [menuRoleId, setMenuRoleId] = useState('');
  const roles = member.roles.flatMap((id) => guild.roles[id] ?? []).toSorted((a, b) => b.position - a.position);

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <Menu navId="dev-context" aria-label={intl.string(t.COPY_ID_ROLE)} onClose={onClose} onSelect={onClose}>
      <MenuItem
        id={`devmode-copy-id-${menuRoleId}`}
        label={intl.string(t.COPY_ID_ROLE)}
        icon={IdIcon}
        action={() => void navigator.clipboard.writeText(menuRoleId)}
      />
    </Menu>
  ));

  const canRemove = (role: Role) => {
    return isLinkedRole(role) ? isOwn : !role.managed && client.permissions.canManageRole(guild.id, role);
  };

  const remove = (role: Role) => {
    return isLinkedRole(role) ? leaveLinkedRole(guild.id, role.id) : takeRole(guild.id, member.user_id, role.id);
  };

  const isInteractive = canManage || isDeveloper || roles.some(canRemove);

  return (
    <>
      <UserProfileRoleList
        guild={guild}
        roles={roles}
        isCollapsible={isCollapsible}
        editing={
          isInteractive
            ? {
                canRemove,
                onRemove: (role) => void remove(role),
                onContextMenu: isDeveloper
                  ? (event, role) => {
                      setMenuRoleId(role.id);
                      openContextMenu(event);
                    }
                  : undefined,
                renderAddButton: canManage
                  ? (props) => <AddRoleButton {...props} guild={guild} member={member} />
                  : undefined,
              }
            : undefined
        }
      />

      {contextMenu}
    </>
  );
};
