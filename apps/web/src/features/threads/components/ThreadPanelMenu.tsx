import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup, MenuItem, WindowLaunchIcon } from 'discord-mana';
import { useThreadItems } from '@/features/channel-list';
import { openThread } from '@/features/threads/lib/openThread';
import { focusSearchNext } from '@/features/search/lib/searchFocus';
import { openHeaderPopoutNext } from '@/shared/hooks/useHeaderPopout';

interface ThreadPanelMenuProps {
  thread: Channel;
  onClose: () => void;
}

/** For a thread that's open next to its channel. It has what the full view has buttons for. */
export const ThreadPanelMenu = ({ thread, onClose }: ThreadPanelMenuProps) => {
  const items = useThreadItems(thread);
  const openFullView = () => openThread(thread, { isFullView: true });

  const openSearch = () => {
    openFullView();
    focusSearchNext();
  };

  const openPins = () => {
    openFullView();
    openHeaderPopoutNext('pins');
  };

  return (
    <Menu
      navId="thread-panel-menu"
      aria-label={intl.string(t.THREAD_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>
        {items.join}
        <MenuItem id="open" label={intl.string(t.OPEN_IN_FULL_VIEW)} action={openFullView} />
      </MenuGroup>

      <MenuGroup>
        {items.mute}
        {items.notifications}
      </MenuGroup>

      <MenuGroup>
        {items.edit}
        {items.pin}
        {items.tags}
      </MenuGroup>

      <MenuGroup>
        <MenuItem id="search" label={intl.string(t.SEARCH)} icon={WindowLaunchIcon} action={openSearch} />
        <MenuItem id="pins" label={intl.string(t.PINS)} icon={WindowLaunchIcon} action={openPins} />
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
