import type { Guild, Role } from '@discord/core';
import { useEffect } from 'react';
import { useRoleActions } from '@/features/server-settings/pages/roles/hooks/useRoleActions';
import { useRoleLock } from '@/features/server-settings/pages/roles/hooks/useRoleLock';
import { loadRoleLinks } from '@/features/server-settings/pages/roles/lib/roleLinks';
import { LIST, type RoleTab, type RoleView } from '@/features/server-settings/pages/roles/lib/roleView';
import { DisplayTab } from './display/DisplayTab';
import { LinksTab } from './links/LinksTab';
import { MembersTab } from './members/MembersTab';
import { PermissionsTab } from './PermissionsTab';
import type { RoleHeaderProps } from './RoleHeader';
import { RoleSidebar } from './RoleSidebar';
import styles from './RoleEditor.module.css';

interface RoleEditorProps {
  guild: Guild;

  /** All of them in their order, with @everyone at the end. */
  roles: Role[];

  role: Role;
  view: RoleView;
  onChangeView: (view: RoleView) => void;
  onCreate: () => void;
}

const TABS = { display: DisplayTab, permissions: PermissionsTab, links: LinksTab, members: MembersTab };

/** One role, next to the list of the other ones. */
export const RoleEditor = ({ guild, roles, role, view, onChangeView, onCreate }: RoleEditorProps) => {
  const getLock = useRoleLock(guild);
  const actions = useRoleActions(guild, (roleId) => onChangeView({ roleId, tab: 'display', isNameFocused: true }));

  // There's nothing else to change of @everyone.
  const tab: RoleTab = role.id === guild.id ? 'permissions' : view.tab;
  const Tab = TABS[tab];

  useEffect(() => void loadRoleLinks(guild.id, role.id), [guild.id, role.id]);

  const header: RoleHeaderProps = {
    guild,
    role,
    tab,
    actions,
    onChangeTab: (next) => onChangeView({ roleId: role.id, tab: next }),
  };

  return (
    <div className={styles.page}>
      <RoleSidebar
        guild={guild}
        roles={roles}
        selectedId={role.id}
        actions={actions}
        onSelect={(roleId) => onChangeView({ roleId, tab })}
        onBack={() => onChangeView(LIST)}
        onCreate={onCreate}
      />

      <div className={styles.content}>
        <Tab
          key={role.id}
          guild={guild}
          role={role}
          isLocked={getLock(role) !== null}
          isNameFocused={view.isNameFocused}
          header={header}
        />
      </div>
    </div>
  );
};
