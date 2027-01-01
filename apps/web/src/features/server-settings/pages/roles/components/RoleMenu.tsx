import type { Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ArrowSmallRightIcon, CopyIcon, Menu, MenuGroup, MenuItem, TrashIcon } from 'discord-mana';
import type { RoleActions } from '@/features/server-settings/pages/roles/hooks/useRoleActions';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';

interface RoleMenuProps {
  role: Role;
  actions: RoleActions;
  onClose: () => void;
}

export const RoleMenu = ({ role, actions, onClose }: RoleMenuProps) => {
  const copyIdItem = useCopyIdItem(intl.string(t.COPY_ID_ROLE), role.id);
  const canChange = actions.canChange(role);

  return (
    <Menu
      navId="guild-settings-role-context"
      aria-label={intl.string(t.GUILD_ROLE_ACTIONS_MENU_LABEL)}
      onClose={onClose}
    >
      {canChange && (
        <MenuGroup>
          <MenuItem
            id="duplicate-role"
            label={intl.string(t.DUPLICATE_ROLE)}
            icon={CopyIcon}
            action={() => void actions.duplicate(role)}
          />
        </MenuGroup>
      )}

      {actions.canViewAs(role) && (
        <MenuItem
          id="view-as-role"
          label={intl.string(t.VIEW_AS_ROLE)}
          icon={ArrowSmallRightIcon}
          action={() => actions.viewAs(role)}
        />
      )}

      {copyIdItem}

      {canChange && (
        <MenuGroup>
          <MenuItem
            id="delete-role"
            label={intl.string(t.DELETE)}
            color="danger"
            icon={TrashIcon}
            action={() => actions.remove(role)}
          />
        </MenuGroup>
      )}
    </Menu>
  );
};
