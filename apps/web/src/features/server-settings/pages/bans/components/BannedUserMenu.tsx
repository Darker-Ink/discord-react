import type { User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup } from 'discord-mana';
import { usePersonItems } from '@/features/user-menu';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';

interface BannedUserMenuProps {
  user: User;
  onClose: () => void;
}

export const BannedUserMenu = ({ user, onClose }: BannedUserMenuProps) => {
  const { profile, message } = usePersonItems(user, null);
  const copyIdItem = useCopyIdItem(intl.string(t.COPY_ID_USER), user.id);

  return (
    <Menu navId="user-context" aria-label={intl.string(t.USER_ACTIONS_MENU_LABEL)} onClose={onClose}>
      <MenuGroup>
        {profile}
        {message}
      </MenuGroup>

      <MenuGroup>{copyIdItem}</MenuGroup>
    </Menu>
  );
};
