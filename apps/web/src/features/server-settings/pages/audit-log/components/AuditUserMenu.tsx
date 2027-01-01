import type { User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup } from 'discord-mana';
import { useModerationItems, usePersonItems } from '@/features/user-menu';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';

interface AuditUserMenuProps {
  user: User;
  guildId: string;
  onClose: () => void;
}

export const AuditUserMenu = ({ user, guildId, onClose }: AuditUserMenuProps) => {
  const { profile, message } = usePersonItems(user, guildId);
  const { roles } = useModerationItems(user, guildId);
  const copyIdItem = useCopyIdItem(intl.string(t.COPY_ID_USER), user.id);

  return (
    <Menu navId="user-context" aria-label={intl.string(t.USER_ACTIONS_MENU_LABEL)} onClose={onClose}>
      <MenuGroup>
        {profile}
        {message}
      </MenuGroup>

      <MenuGroup>{roles}</MenuGroup>
      <MenuGroup>{copyIdItem}</MenuGroup>
    </Menu>
  );
};
