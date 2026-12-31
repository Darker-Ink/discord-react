import { client } from '@/shared/lib/client';
import { createEntries, toSavedFolders, type FolderEntry, type ListEntry } from './entries';
import { moveEntry, type DropTarget } from './moveEntry';
import { selectGuildIds } from './selectGuildIds';

const { guilds, userSettings } = client.stores;

const getSaved = () => userSettings.getState().settings?.guildFolders;

export const getEntries = () => createEntries(getSaved(), selectGuildIds(guilds.getState()));

const save = (entries: ListEntry[]) => {
  client.settings.edit('settings', 'guildFolders', (section) => {
    Object.assign(section, toSavedFolders(entries, getSaved()));
  });
};

export const saveMove = (id: string, target: DropTarget) => {
  const entries = getEntries();
  const moved = moveEntry(entries, id, target);

  if (moved !== entries) {
    save(moved);
  }
};

export const saveFolder = (folderId: string, changes: Pick<FolderEntry, 'name' | 'color'>) => {
  save(
    getEntries().map((entry) => (entry.type === 'folder' && entry.id === folderId ? { ...entry, ...changes } : entry)),
  );
};
