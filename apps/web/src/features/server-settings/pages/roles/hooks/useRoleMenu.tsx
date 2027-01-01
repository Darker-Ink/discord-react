import type { Role } from '@discord/core';
import { RoleMenu } from '@/features/server-settings/pages/roles/components/RoleMenu';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import type { RoleActions } from './useRoleActions';

/** `hasMenu` is false when there's nothing the user can do with the role. */
export const useRoleMenu = (role: Role, actions: RoleActions) => {
  const isDeveloper = useDeveloperMode();

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <RoleMenu {...props} role={role} actions={actions} />
  ));

  const hasMenu = isDeveloper || actions.canChange(role) || actions.canViewAs(role);

  return { hasMenu, openContextMenu, contextMenu };
};
