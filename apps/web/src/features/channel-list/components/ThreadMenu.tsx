import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup, MenuItem } from 'discord-mana';
import { useFavoriteItems } from '@/features/favorites/hooks/useFavoriteItems';
import { usePlaceItems } from '@/features/favorites/hooks/usePlaceItems';
import { useThreadItems } from '@/features/channel-list/hooks/useThreadItems';
import { useIsUnread } from '@/features/channel-list/hooks/useIsUnread';
import { client } from '@/shared/lib/client';

interface ThreadMenuProps {
  thread: Channel;
  onClose: () => void;
}

/** What the user can do with a thread. Items without an action don't do anything yet. */
export const ThreadMenu = ({ thread, onClose }: ThreadMenuProps) => {
  const items = useThreadItems(thread);
  const place = usePlaceItems(thread);
  const favorite = useFavoriteItems(thread);
  const isUnread = useIsUnread(thread);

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
          disabled={!isUnread}
          action={() => void client.readStates.markRead(thread.id)}
        />
      </MenuGroup>

      <MenuGroup>
        {place.goToServer}
        {place.move}
        {place.nickname}
      </MenuGroup>

      <MenuGroup>{favorite.add}</MenuGroup>

      <MenuGroup>
        {items.invitable}
        {items.archive}
        {items.lock}
        {items.edit}
        {items.tags}
        {items.copyLink}
      </MenuGroup>

      <MenuGroup>
        {items.mute}
        {items.notifications}
      </MenuGroup>

      <MenuGroup>
        {items.pin}
        {items.remove}
      </MenuGroup>

      <MenuGroup>
        {items.leave}
        {favorite.remove}
      </MenuGroup>

      <MenuGroup>{items.copyId}</MenuGroup>
    </Menu>
  );
};
