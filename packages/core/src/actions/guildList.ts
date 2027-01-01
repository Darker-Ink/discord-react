import { SaveDelay } from '@core/constants';
import {
  addFolder,
  createEntries,
  createFolderId,
  moveEntry,
  removeFolder,
  setFolderGuilds,
  toSavedFolders,
  type GuildFolder,
  type GuildListEntry,
  type GuildListTarget,
} from '@core/guildList';
import { getGuildIdsByJoinTime } from '@core/stores/guildList';
import type { ActionContext } from './context';
import type { SettingsActions } from './settings';

/** The order of the servers, and their folders. Discord syncs both. */
export const createGuildListActions = ({ stores }: ActionContext, settings: SettingsActions) => {
  /** Changes the newest list, so a move on another device isn't undone. */
  const change = (update: (entries: GuildListEntry[]) => GuildListEntry[], delay: number = SaveDelay.Rare) => {
    settings.edit(
      'settings',
      'guildFolders',
      (section) => {
        const entries = createEntries(section, getGuildIdsByJoinTime(stores.guilds.getState()));
        const updated = update(entries);

        if (updated === entries) {
          return false;
        }

        section.folders = toSavedFolders(updated);
      },
      { delay },
    );
  };

  return {
    /** Moves a server or a folder next to another one. With `inside`, servers go in a folder or make a new one. */
    move: (id: string, target: GuildListTarget) => {
      const folderId = createFolderId();

      change((entries) => moveEntry(entries, id, target, folderId), SaveDelay.Often);
    },

    /** Returns the folder's id. */
    createFolder: (guildIds: string[], name = '') => {
      const folderId = createFolderId();

      change((entries) => addFolder(entries, folderId, guildIds, name));

      return folderId;
    },

    /** With `guildIds`, servers that aren't in it anymore go after the folder. */
    editFolder: (folderId: string, { guildIds, ...changes }: Partial<Omit<GuildFolder, 'type' | 'id'>>) => {
      change((entries) => {
        const edited = entries.map((entry) => (entry.id === folderId ? { ...entry, ...changes } : entry));

        return guildIds ? setFolderGuilds(edited, folderId, guildIds) : edited;
      });
    },

    /** Its servers stay, in the same place. */
    deleteFolder: (folderId: string) => change((entries) => removeFolder(entries, folderId)),
  };
};
