import type { Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Menu, MenuGroup, MenuItem, StarIcon } from 'discord-mana';
import { useThreadItems } from '@/features/channel-list/hooks/useThreadItems';
import { useUnreadIdsInside } from '@/features/channel-list/hooks/useUnreadIdsInside';
import { client } from '@/shared/lib/client';

interface ThreadMenuProps {
  thread: Channel;
  onClose: () => void;
}

/** What the user can do with a thread. Items without an action don't do anything yet. */
export const ThreadMenu = ({ thread, onClose }: ThreadMenuProps) => {
  const items = useThreadItems(thread);
  const unreadIds = useUnreadIdsInside(thread.guild_id ?? '', thread.id);

  return (
    <Menu
      navId="thread-menu"
      aria-label={intl.string(t.THREAD_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>{items.join}</MenuGroup>

      <MenuGroup>
        <MenuItem
          id="mark-read"
          label={intl.string(t.MARK_AS_READ)}
          disabled={unreadIds.length === 0}
          action={() => void client.readStates.markRead(thread.id)}
        />
      </MenuGroup>

      <MenuGroup>
        <MenuItem id="favorite" label={intl.string(t.FAVORITES_GUILD_ADD_TO_FAVORITES)} iconLeft={StarIcon} />
      </MenuGroup>

      <MenuGroup>
        {items.invitable}
        {items.archive}
        {items.lock}
        {items.edit}
        {items.copyLink}
      </MenuGroup>

      <MenuGroup>
        {items.mute}
        {items.notifications}
      </MenuGroup>

      <MenuGroup>{items.remove}</MenuGroup>
      <MenuGroup>{items.leave}</MenuGroup>
      <MenuGroup>{items.copyId}</MenuGroup>
    </Menu>
  );
};
