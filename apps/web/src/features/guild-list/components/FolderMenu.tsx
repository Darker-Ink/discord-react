import { Menu, MenuGroup, MenuItem, openModal } from 'discord-mana';
import type { FolderEntry } from '@/features/guild-list/lib/entries';
import { closeAllFolders, useHasOpenFolders } from '@/features/guild-list/lib/openFolders';
import { renderMoveItem } from '@/features/guild-list/lib/renderMoveItem';
import { useUnreadChannelIds } from '@/shared/hooks/useUnreadChannelIds';
import { client } from '@/shared/lib/client';
import { FolderSettings } from './FolderSettings';

interface FolderMenuProps {
  folder: FolderEntry;
  onClose: () => void;
}

export const FolderMenu = ({ folder, onClose }: FolderMenuProps) => {
  const unreadIds = useUnreadChannelIds(...folder.guildIds);
  const hasOpenFolders = useHasOpenFolders();

  return (
    <Menu navId="folder-menu" aria-label="Folder actions" onClose={onClose} onSelect={onClose}>
      <MenuGroup>
        <MenuItem
          id="mark-read"
          label="Mark Folder As Read"
          disabled={unreadIds.length === 0}
          action={() => void client.guilds.markRead(unreadIds)}
        />
      </MenuGroup>

      <MenuGroup>{renderMoveItem(folder.id)}</MenuGroup>

      <MenuGroup>
        <MenuItem
          id="settings"
          label="Folder Settings"
          action={() => openModal((props) => <FolderSettings folder={folder} {...props} />)}
        />

        {hasOpenFolders && <MenuItem id="close-all" label="Close All Folders" action={closeAllFolders} />}
      </MenuGroup>
    </Menu>
  );
};
