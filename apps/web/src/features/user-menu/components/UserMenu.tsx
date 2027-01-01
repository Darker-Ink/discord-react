import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup } from 'discord-mana';
import type { CallItems } from '@/features/user-menu/lib/types';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';
import { useChannel, useUser } from '@/shared/hooks/useEntities';
import { GroupUserMenu } from './GroupUserMenu';
import { GuildUserMenu } from './GuildUserMenu';

interface UserMenuProps {
  userId: string;

  /** Null in direct messages. */
  guildId: string | null | undefined;

  /** Where the person was clicked. */
  channelId?: string | null;

  /** What's about the call, when it's opened from one. */
  callItems?: CallItems;

  onClose: () => void;
}

/** The menu for a right click on someone, wherever they are. */
export const UserMenu = ({ userId, guildId, channelId, callItems, onClose }: UserMenuProps) => {
  const user = useUser(userId);
  const channel = useChannel(channelId);
  const copyId = useCopyIdItem(intl.string(t.COPY_ID_USER), userId);

  // Webhooks aren't anyone, so there's nothing else to do with them.
  if (!user) {
    return (
      <Menu
        navId="user-context"
        aria-label={intl.string(t.USER_ACTIONS_MENU_LABEL)}
        onClose={onClose}
        onSelect={undefined}
      >
        <MenuGroup>{copyId}</MenuGroup>
      </Menu>
    );
  }

  return guildId ? (
    <GuildUserMenu user={user} guildId={guildId} channelId={channelId} callItems={callItems} onClose={onClose} />
  ) : (
    <GroupUserMenu user={user} channel={channel} callItems={callItems} onClose={onClose} />
  );
};
