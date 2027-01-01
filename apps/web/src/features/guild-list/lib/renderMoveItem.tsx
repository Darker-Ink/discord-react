import type { GuildFolder } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { MenuGroup, MenuItem } from 'discord-mana';
import { client } from '@/shared/lib/client';
import { getFolderName } from './folderNames';

const renderFolders = (id: string, folders: GuildFolder[], current: GuildFolder | undefined) => {
  const { guilds } = client.stores.guilds.getState();

  return (
    <MenuItem id="move-to-folder" label={intl.string(t.MOVE_TO_FOLDER)}>
      <MenuGroup>
        <MenuItem
          id="no-folder"
          label={intl.string(t.MOVE_TO_NO_FOLDER)}
          disabled={!current}
          action={() => current && client.guildList.move(id, { id: current.id, place: 'after' })}
        />
      </MenuGroup>

      <MenuGroup>
        {folders.map((folder) => (
          <MenuItem
            key={folder.id}
            id={`folder-${folder.id}`}
            label={getFolderName(folder, guilds)}
            disabled={folder === current}
            action={() => client.guildList.move(id, { id: folder.id, place: 'inside' })}
          />
        ))}
      </MenuGroup>
    </MenuItem>
  );
};

/** The menu item to move a server or folder without dragging it. Menus read their children, so it's no component. */
export const renderMoveItem = (id: string) => {
  const entries = client.stores.guildList.getState().entries;
  const folders = entries.filter((entry) => entry.type === 'folder');
  const current = folders.find(({ guildIds }) => guildIds.includes(id));
  const ids = current?.guildIds ?? entries.map((entry) => entry.id);

  const first = ids[0];
  const last = ids[ids.length - 1];

  const isFolder = folders.some((folder) => folder.id === id);

  return (
    <MenuItem key="move-to" id="move-to" label={intl.string(t.MOVE_TO_MENU)}>
      <MenuGroup>{!isFolder && folders.length > 0 && renderFolders(id, folders, current)}</MenuGroup>

      <MenuGroup>
        <MenuItem
          id="move-to-first"
          label={intl.string(current ? t.MOVE_TO_FOLDER_FIRST : t.MOVE_TO_LIST_FIRST)}
          disabled={id === first}
          action={() => client.guildList.move(id, { id: first, place: 'before' })}
        />

        <MenuItem
          id="move-to-last"
          label={intl.string(current ? t.MOVE_TO_FOLDER_LAST : t.MOVE_TO_LIST_LAST)}
          disabled={id === last}
          action={() => client.guildList.move(id, { id: last, place: 'after' })}
        />
      </MenuGroup>
    </MenuItem>
  );
};
