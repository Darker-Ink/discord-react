import type { User } from '@discord-react/core';
import { Menu, MenuGroup, MenuItem } from 'discord-mana';
import { openFullProfile } from '@/features/user-profile';
import { useOpenDirectMessage } from '@/shared/hooks/useOpenDirectMessage';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { renderCopyItem } from '@/shared/lib/renderCopyItem';

interface MemberMenuProps {
  user: User;
  guildId: string | null;
  onClose: () => void;
}

export const MemberMenu = ({ user, guildId, onClose }: MemberMenuProps) => {
  const openDirectMessage = useOpenDirectMessage();
  const canMessage = useCurrentUser()?.id !== user.id && !user.system;

  return (
    <Menu navId="user-context" aria-label="User Settings Actions" onClose={onClose} onSelect={onClose}>
      <MenuGroup>
        <MenuItem id="user-profile" label="Profile" action={() => openFullProfile(user, guildId)} />
        {canMessage && <MenuItem id="message-user" label="Message" action={() => void openDirectMessage(user.id)} />}
      </MenuGroup>

      <MenuGroup>{renderCopyItem('Copy User ID', user.id)}</MenuGroup>
    </Menu>
  );
};
