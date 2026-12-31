import { Menu, MenuGroup } from 'discord-mana';
import { renderCopyItem } from '@/shared/lib/renderCopyItem';
import { useChannel, useUser } from '@/shared/hooks/useEntities';
import { GroupUserMenu } from './GroupUserMenu';
import { GuildUserMenu } from './GuildUserMenu';

interface UserMenuProps {
  userId: string;

  /** Null in direct messages. */
  guildId: string | null | undefined;

  /** Where the person was clicked. */
  channelId?: string | null;

  onClose: () => void;
}

/** The menu for a right click on someone, wherever they are. */
export const UserMenu = ({ userId, guildId, channelId, onClose }: UserMenuProps) => {
  const user = useUser(userId);
  const channel = useChannel(channelId);

  // Webhooks aren't anyone, so there's nothing else to do with them.
  if (!user) {
    return (
      <Menu navId="user-context" aria-label="User Settings Actions" onClose={onClose} onSelect={undefined}>
        <MenuGroup>{renderCopyItem('Copy User ID', userId)}</MenuGroup>
      </Menu>
    );
  }

  return guildId ? (
    <GuildUserMenu user={user} guildId={guildId} onClose={onClose} />
  ) : (
    <GroupUserMenu user={user} channel={channel} onClose={onClose} />
  );
};
