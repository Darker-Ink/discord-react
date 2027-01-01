import type { GuildFolder } from '@discord-react/core';
import { Menu, MenuGroup, MenuItem } from 'discord-mana';
import { closeAllFolders, useHasOpenFolders } from '@/features/guild-list/lib/openFolders';
import { renderMoveItem } from '@/features/guild-list/lib/renderMoveItem';
import { guildModals } from '@/features/guilds';
import { useHasUnreads } from '@/shared/hooks/useHasUnreads';
import { client } from '@/shared/lib/client';

interface FolderMenuProps {
  folder: GuildFolder;
  onClose: () => void;
}

export const FolderMenu = ({ folder, onClose }: FolderMenuProps) => {
  const hasUnreads = useHasUnreads(folder.guildIds);
  const hasOpenFolders = useHasOpenFolders();

  return (
    <Menu navId="folder-menu" aria-label="Folder actions" onClose={onClose} onSelect={onClose}>
      <MenuGroup>
        <MenuItem
          id="mark-read"
          label="Mark Folder As Read"
          disabled={!hasUnreads}
          action={() => void client.readStates.markGuildsRead(folder.guildIds)}
        />
      </MenuGroup>

      <MenuGroup>{renderMoveItem(folder.id)}</MenuGroup>

      <MenuGroup>
        <MenuItem
          id="settings"
          label="Folder Settings"
          action={() => {
            void guildModals.folderSettings.open({
              folder,
              onSave: (changes) => client.guildList.editFolder(folder.id, changes),
            });
          }}
        />

        {hasOpenFolders && <MenuItem id="close-all" label="Close All Folders" action={closeAllFolders} />}
      </MenuGroup>
    </Menu>
  );
};
