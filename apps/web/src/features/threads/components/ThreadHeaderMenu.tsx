import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup, MenuItem } from 'discord-mana';
import { useFavoriteItems } from '@/features/favorites/hooks/useFavoriteItems';
import { useThreadItems } from '@/features/channel-list';
import { jumpToTop } from '@/features/messages/lib/jumpRequests';
import { openThread } from '@/features/threads/lib/openThread';
import { client } from '@/shared/lib/client';

interface ThreadHeaderMenuProps {
  thread: Channel;
  onClose: () => void;
}

/** For a thread that's open in place of its channel. Its notifications have a button of their own. */
export const ThreadHeaderMenu = ({ thread, onClose }: ThreadHeaderMenuProps) => {
  const favorite = useFavoriteItems(thread);
  const items = useThreadItems(thread);

  return (
    <Menu
      navId="thread-header-menu"
      aria-label={intl.string(t.THREAD_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>{items.join}</MenuGroup>

      <MenuGroup>
        <MenuItem id="top" label={intl.string(t.JUMP_TO_TOP)} action={() => jumpToTop(thread.id)} />
        {items.edit}
        {items.pin}
        {items.tags}

        {client.settings.get('useThreadSidebar') && (
          <MenuItem id="open" label={intl.string(t.OPEN_IN_SPLIT_VIEW)} action={() => openThread(thread)} />
        )}
      </MenuGroup>

      <MenuGroup>{favorite.add}</MenuGroup>

      <MenuGroup>
        {items.invitable}
        {items.archive}
        {items.lock}
        {items.remove}
      </MenuGroup>

      <MenuGroup>
        {items.leave}
        {favorite.remove}
      </MenuGroup>

      <MenuGroup>
        {items.copyLink}
        {items.copyId}
      </MenuGroup>
    </Menu>
  );
};
