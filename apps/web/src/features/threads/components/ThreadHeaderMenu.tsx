import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup, MenuItem, StarIcon } from 'discord-mana';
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

      <MenuGroup>
        <MenuItem id="favorite" label={intl.string(t.FAVORITES_GUILD_ADD_TO_FAVORITES)} iconLeft={StarIcon} />
      </MenuGroup>

      <MenuGroup>
        {items.invitable}
        {items.archive}
        {items.lock}
        {items.remove}
      </MenuGroup>

      <MenuGroup>{items.leave}</MenuGroup>

      <MenuGroup>
        {items.copyLink}
        {items.copyId}
      </MenuGroup>
    </Menu>
  );
};
