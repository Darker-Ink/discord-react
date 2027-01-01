import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup, MenuItem, TrashIcon } from 'discord-mana';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';

interface OverwriteMenuProps {
  id: string;
  isRole: boolean;

  /** Missing for @everyone. */
  onRemove?: () => void;

  onClose: () => void;
}

export const OverwriteMenu = ({ id, isRole, onRemove, onClose }: OverwriteMenuProps) => {
  const copyIdItem = useCopyIdItem(intl.string(isRole ? t.COPY_ID_ROLE : t.COPY_ID_USER), id);

  return (
    <Menu
      navId={isRole ? 'role-permissions-menu' : 'member-permissions-menu'}
      aria-label={intl.string(
        isRole ? t.CHANNEL_PERMISSIONS_ROLE_ACTIONS_MENU_LABEL : t.CHANNEL_PERMISSIONS_MEMBER_ACTIONS_MENU_LABEL,
      )}
      onClose={onClose}
    >
      {onRemove && (
        <MenuGroup>
          <MenuItem
            id="remove-permission"
            color="danger"
            label={intl.string(isRole ? t.SETTINGS_PERMISSIONS_REMOVE_ROLE : t.SETTINGS_PERMISSIONS_REMOVE_USER)}
            icon={TrashIcon}
            action={onRemove}
          />
        </MenuGroup>
      )}

      <MenuGroup>{copyIdItem}</MenuGroup>
    </Menu>
  );
};
